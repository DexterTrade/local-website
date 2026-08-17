-- ─────────────────────────────────────────────
-- Parcel invoice — printable billing breakdown, one row per parcel.
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

create table if not exists public.parcel_invoice (
  id                   bigint generated always as identity primary key,
  parcel_id            uuid not null unique references public.parcel (id) on delete cascade,
  rate_per_kg          numeric,
  description_of_goods text,
  customs_handling     numeric,
  packing_fee          numeric,
  other_charges        numeric,
  other_charges_label  text,
  total_amount         numeric,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- RLS: public may read (so customers can view/print on /track), only signed-in admins may write
alter table public.parcel_invoice enable row level security;

drop policy if exists "public read parcel_invoice" on public.parcel_invoice;
create policy "public read parcel_invoice" on public.parcel_invoice
  for select using (true);

drop policy if exists "auth write parcel_invoice" on public.parcel_invoice;
create policy "auth write parcel_invoice" on public.parcel_invoice
  for all to authenticated using (true) with check (true);
