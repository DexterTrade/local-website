-- ─────────────────────────────────────────────
-- Order form update:
--   - drop weight_per_box (removed from the form)
--   - add pickup_country (ISO code) + pickup_city, a cascading
--     country → city selector in the Orders form
--   - add sender_address / receiver_address, free text
-- ─────────────────────────────────────────────

alter table public.parcel drop column if exists weight_per_box;

alter table public.parcel
  add column if not exists pickup_country text,
  add column if not exists pickup_city text,
  add column if not exists sender_address text,
  add column if not exists receiver_address text;
