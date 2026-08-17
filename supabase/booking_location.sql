-- ─────────────────────────────────────────────
-- Replace the pickup country/city cascading dropdown with a single
-- free-text "Booking Location" field.
-- ─────────────────────────────────────────────

alter table public.parcel drop column if exists pickup_country;
alter table public.parcel drop column if exists pickup_city;

alter table public.parcel add column if not exists booking_location text;
