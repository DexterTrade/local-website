-- ═════════════════════════════════════════════════════════════════════
-- PRODUCTION MIGRATION — brings a database that is still on the original
-- schema up to what the current app expects.
--
-- BEFORE RUNNING: take a backup. Supabase Dashboard → Database → Backups,
-- or:  npx supabase db dump --db-url "<PROD_URL>" -f backup.sql
--
-- Safe to run more than once: every step checks first, so re-running is a
-- no-op. Run the whole file in one go in the SQL Editor.
--
-- Replaces running these individually (do NOT also run them):
--   parcel_history.sql, parcel_invoice.sql, add_no_of_boxes.sql,
--   add_dim_weight.sql, update_order_form_fields.sql,
--   pickup_and_address_fields.sql, booking_location.sql,
--   tracking_code.sql, numeric_weights.sql
-- ═════════════════════════════════════════════════════════════════════

begin;

-- ── 1. parcel_history ────────────────────────────────────────────────
create table if not exists public.parcel_history (
  id          bigint generated always as identity primary key,
  parcel_id   uuid not null references public.parcel (id) on delete cascade,
  status_id   bigint not null references public.parcel_status (id),
  location    text,
  note        text,
  event_time  timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

create index if not exists parcel_history_parcel_idx
  on public.parcel_history (parcel_id, event_time desc);

alter table public.parcel_history enable row level security;
drop policy if exists "public read parcel_history" on public.parcel_history;
create policy "public read parcel_history" on public.parcel_history
  for select using (true);
drop policy if exists "auth write parcel_history" on public.parcel_history;
create policy "auth write parcel_history" on public.parcel_history
  for all to authenticated using (true) with check (true);

-- every existing parcel gets one history row at its current status
insert into public.parcel_history (parcel_id, status_id, event_time)
select p.id, p.status_id, coalesce(p.updated_at, p.created_at)
from public.parcel p
where not exists (
  select 1 from public.parcel_history h where h.parcel_id = p.id
);

-- ── 2. parcel_invoice ────────────────────────────────────────────────
create table if not exists public.parcel_invoice (
  id                   bigint generated always as identity primary key,
  parcel_id            uuid not null unique references public.parcel (id) on delete cascade,
  rate_per_kg          numeric,
  description_of_goods text,
  misc_charges         numeric,
  total_amount         numeric,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table public.parcel_invoice add column if not exists misc_charges numeric;

alter table public.parcel_invoice enable row level security;
drop policy if exists "public read parcel_invoice" on public.parcel_invoice;
create policy "public read parcel_invoice" on public.parcel_invoice
  for select using (true);
drop policy if exists "auth write parcel_invoice" on public.parcel_invoice;
create policy "auth write parcel_invoice" on public.parcel_invoice
  for all to authenticated using (true) with check (true);

-- Fold any legacy split charges into misc_charges BEFORE dropping them,
-- so no money data is lost.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='parcel_invoice'
               and column_name='customs_handling') then
    execute $q$
      update public.parcel_invoice
      set misc_charges = coalesce(misc_charges, 0)
                       + coalesce(customs_handling, 0)
                       + coalesce(packing_fee, 0)
                       + coalesce(other_charges, 0)
      where coalesce(customs_handling,0) + coalesce(packing_fee,0)
          + coalesce(other_charges,0) <> 0
    $q$;
  end if;
end $$;

alter table public.parcel_invoice drop column if exists customs_handling;
alter table public.parcel_invoice drop column if exists packing_fee;
alter table public.parcel_invoice drop column if exists other_charges;
alter table public.parcel_invoice drop column if exists other_charges_label;

-- ── 3. parcel: new columns ───────────────────────────────────────────
alter table public.parcel
  add column if not exists no_of_boxes      integer,
  add column if not exists dim_weight       text,
  add column if not exists sender_address   text,
  add column if not exists receiver_address text,
  add column if not exists booking_location text;

-- ── 4. parcel: retired columns ───────────────────────────────────────
alter table public.parcel drop column if exists weight_per_box;
alter table public.parcel drop column if exists pickup_country;
alter table public.parcel drop column if exists pickup_city;

-- ── 5. tracking_code (DEX + MM + 0 + YY + 0 + sequence) ──────────────
create sequence if not exists public.parcel_tracking_seq start with 1;

alter table public.parcel add column if not exists tracking_code text;

create or replace function public.set_parcel_tracking_code()
returns trigger
language plpgsql
as $$
begin
  if new.tracking_code is null then
    new.tracking_code := 'DEX'
      || to_char(new.created_at, 'MM')
      || '0'
      || to_char(new.created_at, 'YY')
      || '0'
      || nextval('public.parcel_tracking_seq')::text;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_parcel_tracking_code on public.parcel;
create trigger trg_set_parcel_tracking_code
before insert on public.parcel
for each row execute function public.set_parcel_tracking_code();

-- backfill oldest-first so codes follow booking order
do $$
declare r record; n bigint;
begin
  for r in select id, created_at from public.parcel
           where tracking_code is null order by created_at asc
  loop
    n := nextval('public.parcel_tracking_seq');
    update public.parcel
    set tracking_code = 'DEX' || to_char(r.created_at,'MM') || '0'
                     || to_char(r.created_at,'YY') || '0' || n::text
    where id = r.id;
  end loop;
end $$;

alter table public.parcel alter column tracking_code set not null;
alter table public.parcel drop constraint if exists parcel_tracking_code_key;
alter table public.parcel add constraint parcel_tracking_code_key unique (tracking_code);

-- ── 6. numeric weights + unit ────────────────────────────────────────
alter table public.parcel
  add column if not exists weight_unit text not null default 'kg';

alter table public.parcel drop constraint if exists parcel_weight_unit_check;
alter table public.parcel
  add constraint parcel_weight_unit_check check (weight_unit in ('kg','lb','oz'));

-- only convert if still text, so re-runs are safe
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='parcel'
               and column_name='weight'
               and data_type in ('text','character varying')) then
    execute 'alter table public.parcel alter column weight drop not null';
    execute $q$
      alter table public.parcel alter column weight type numeric
      using nullif(regexp_replace(coalesce(weight::text,''),'[^0-9.]','','g'),'')::numeric
    $q$;
  end if;

  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='parcel'
               and column_name='dim_weight'
               and data_type in ('text','character varying')) then
    execute $q$
      alter table public.parcel alter column dim_weight type numeric
      using nullif(regexp_replace(coalesce(dim_weight::text,''),'[^0-9.]','','g'),'')::numeric
    $q$;
  end if;
end $$;

-- ── 7. RLS on parcel / countries (no-ops if already set) ─────────────
alter table public.parcel enable row level security;
drop policy if exists "public read parcel" on public.parcel;
create policy "public read parcel" on public.parcel for select using (true);
drop policy if exists "auth write parcel" on public.parcel;
create policy "auth write parcel" on public.parcel
  for all to authenticated using (true) with check (true);

commit;

-- ── verify ───────────────────────────────────────────────────────────
select tracking_code, weight, weight_unit, dim_weight, no_of_boxes,
       booking_location, sender_address, receiver_address
from public.parcel
order by created_at desc
limit 10;
