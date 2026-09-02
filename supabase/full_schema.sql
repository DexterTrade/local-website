-- ─────────────────────────────────────────────
-- Dexter Logistics — full schema bootstrap (structure only, no data).
-- Run this once, top to bottom, in a fresh Supabase project's SQL Editor
-- to stand up a new/staging instance identical in shape to production.
--
-- Tables are ordered so foreign keys always reference something already
-- created. RLS policies match the "Tables & RLS rules" table in AGENT.md.
-- ─────────────────────────────────────────────

-- ── Lookup tables (no dependencies) ─────────────────────────────────────────

create table if not exists public.parcel_status (
  id          bigint generated always as identity primary key,
  code        text not null,
  lable       text not null,
  sort_order  integer not null,
  created_at  timestamp with time zone default now()
);

create table if not exists public.feight_type (
  id          bigint generated always as identity primary key,
  code        text not null,
  lable       text not null,
  sort_order  integer not null,
  created_at  timestamp with time zone not null default now()
);

-- ── Tables depending on the lookups above ───────────────────────────────────

create table if not exists public.countries (
  id               bigint generated always as identity primary key,
  rates            double precision,
  country_name     text,
  is_active        boolean not null default true,
  created_at       timestamp with time zone not null default now(),
  freight_type_id  bigint not null default '1'::bigint
    references public.feight_type (id)
);

create sequence if not exists public.parcel_tracking_seq start with 1;

create table if not exists public.parcel (
  id                   uuid not null default gen_random_uuid() primary key,
  tracking_code        text not null unique,
  sender_name          text not null,
  sender_number        text not null,
  sender_address       text,
  receiver_name        text not null,
  receiver_number      text not null,
  receiver_address     text,
  weight               numeric,
  weight_unit          text not null default 'kg'
    check (weight_unit in ('kg', 'lb', 'oz')),
  no_of_boxes          integer,
  dim_weight           numeric,
  booking_location     text,
  shipment_type        text not null default 'LCL'
    check (shipment_type in ('LCL', 'FCL')),
  container_size       text
    check (container_size in ('20ft', '40ft')),
  cbm                  numeric,
  status_id            bigint not null references public.parcel_status (id),
  freight_type_id      bigint not null references public.feight_type (id),
  estimated_delivery   timestamp without time zone,
  created_at           timestamp without time zone not null default now(),
  updated_at           timestamp without time zone,
  delivered_at         timestamp without time zone,
  duty_added           boolean not null default false,
  show_invoice         boolean not null default true
);

-- ── Tables depending on parcel ───────────────────────────────────────────────

create table if not exists public.parcel_history (
  id          bigint generated always as identity primary key,
  parcel_id   uuid not null references public.parcel (id) on delete cascade,
  status_id   bigint not null references public.parcel_status (id),
  location    text,
  note        text,
  event_time  timestamp with time zone not null default now(),
  created_at  timestamp with time zone not null default now()
);

create index if not exists parcel_history_parcel_idx
  on public.parcel_history (parcel_id, event_time desc);

create table if not exists public.parcel_invoice (
  id                    bigint generated always as identity primary key,
  parcel_id             uuid not null unique references public.parcel (id) on delete cascade,
  rate_per_kg           numeric,
  description_of_goods  text,
  misc_charges          numeric,
  total_amount          numeric,
  created_at            timestamp with time zone not null default now(),
  updated_at            timestamp with time zone not null default now()
);

-- ── Tracking code auto-generation ────────────────────────────────────────────
-- e.g. DEX080260XK4P9Q = DEX + MM(08) + "0" + YY(26) + "0" + 6 random chars.
-- Random (not sequential) so a tracking code can't be guessed from another
-- customer's. Charset avoids 0/O/1/I/L to prevent read-aloud mix-ups.

create or replace function public.random_tracking_suffix(len int default 6)
returns text
language sql
as $$
  select string_agg(
    substr(chars, (random() * length(chars))::int + 1, 1),
    ''
  )
  from (select 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' as chars) c,
       generate_series(1, len);
$$;

create or replace function public.set_parcel_tracking_code()
returns trigger
language plpgsql
as $$
declare
  candidate text;
  tries int := 0;
begin
  if new.tracking_code is null then
    loop
      candidate := 'DEX'
        || to_char(new.created_at, 'MM')
        || '0'
        || to_char(new.created_at, 'YY')
        || '0'
        || public.random_tracking_suffix(6);
      tries := tries + 1;
      exit when tries > 20
        or not exists (select 1 from public.parcel where tracking_code = candidate);
    end loop;
    new.tracking_code := candidate;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_parcel_tracking_code on public.parcel;
create trigger trg_set_parcel_tracking_code
before insert on public.parcel
for each row
execute function public.set_parcel_tracking_code();

-- ── Row Level Security ───────────────────────────────────────────────────────
-- Public read on every table; only signed-in admins may write.
-- parcel_status / feight_type are lookup tables — public read only, no public write policy.

alter table public.parcel_status enable row level security;
drop policy if exists "public read parcel_status" on public.parcel_status;
create policy "public read parcel_status" on public.parcel_status
  for select using (true);

alter table public.feight_type enable row level security;
drop policy if exists "public read feight_type" on public.feight_type;
create policy "public read feight_type" on public.feight_type
  for select using (true);

alter table public.countries enable row level security;
drop policy if exists "public read countries" on public.countries;
create policy "public read countries" on public.countries
  for select using (true);
drop policy if exists "auth write countries" on public.countries;
create policy "auth write countries" on public.countries
  for all to authenticated using (true) with check (true);

alter table public.parcel enable row level security;
drop policy if exists "public read parcel" on public.parcel;
create policy "public read parcel" on public.parcel
  for select using (true);
drop policy if exists "auth write parcel" on public.parcel;
create policy "auth write parcel" on public.parcel
  for all to authenticated using (true) with check (true);

alter table public.parcel_history enable row level security;
drop policy if exists "public read parcel_history" on public.parcel_history;
create policy "public read parcel_history" on public.parcel_history
  for select using (true);
drop policy if exists "auth write parcel_history" on public.parcel_history;
create policy "auth write parcel_history" on public.parcel_history
  for all to authenticated using (true) with check (true);

alter table public.parcel_invoice enable row level security;
drop policy if exists "public read parcel_invoice" on public.parcel_invoice;
create policy "public read parcel_invoice" on public.parcel_invoice
  for select using (true);
drop policy if exists "auth write parcel_invoice" on public.parcel_invoice;
create policy "auth write parcel_invoice" on public.parcel_invoice
  for all to authenticated using (true) with check (true);
