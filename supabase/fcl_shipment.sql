-- ─────────────────────────────────────────────
-- Adds FCL (Full Container Load) support alongside the existing LCL
-- (Less than Container Load) flow. A radio button in the Orders form
-- picks the type; FCL swaps in a container size + CBM instead of the
-- LCL weight/DIM-weight/per-kg-rate billing.
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

alter table public.parcel
  add column if not exists shipment_type text not null default 'LCL'
    check (shipment_type in ('LCL', 'FCL'));

alter table public.parcel
  add column if not exists container_size text
    check (container_size in ('20ft', '40ft'));

alter table public.parcel
  add column if not exists cbm numeric;
