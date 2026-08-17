-- ─────────────────────────────────────────────
-- Human-readable tracking / invoice code, e.g. DEX0802601:
--   DEX + MM (creation month) + literal "0" + YY (creation year) + literal "0" + N
-- N is a single global sequence that never resets (order #1, #2, #3 forever).
-- Auto-generated on insert via trigger — the app never sets it manually.
--
-- This becomes what customers/admins search by (replacing the raw UUID for
-- that purpose). parcel.id stays the internal primary key — parcel_history
-- and parcel_invoice still reference it, unchanged.
-- ─────────────────────────────────────────────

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
for each row
execute function public.set_parcel_tracking_code();

-- Backfill existing rows in chronological order, continuing the sequence
-- from wherever it already is (so new orders keep numbering correctly).
do $$
declare
  r record;
  n bigint;
begin
  for r in
    select id, created_at from public.parcel
    where tracking_code is null
    order by created_at asc
  loop
    n := nextval('public.parcel_tracking_seq');
    update public.parcel
    set tracking_code = 'DEX'
      || to_char(r.created_at, 'MM')
      || '0'
      || to_char(r.created_at, 'YY')
      || '0'
      || n::text
    where id = r.id;
  end loop;
end $$;

alter table public.parcel alter column tracking_code set not null;

alter table public.parcel
  drop constraint if exists parcel_tracking_code_key,
  add constraint parcel_tracking_code_key unique (tracking_code);
