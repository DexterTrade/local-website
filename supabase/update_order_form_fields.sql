-- ─────────────────────────────────────────────
-- Order form restructure:
--   - parcel gains weight_per_box (entered alongside weight / no_of_boxes)
--   - parcel_invoice's customs_handling / packing_fee / other_charges /
--     other_charges_label collapse into a single misc_charges amount
--
-- WARNING: the drop columns below discard any data already entered in
-- those columns. Run only on a database you're OK losing that data on
-- (e.g. the staging instance) — not on production without a plan.
-- ─────────────────────────────────────────────

alter table public.parcel
  add column if not exists weight_per_box text;

alter table public.parcel_invoice
  add column if not exists misc_charges numeric;

alter table public.parcel_invoice drop column if exists customs_handling;
alter table public.parcel_invoice drop column if exists packing_fee;
alter table public.parcel_invoice drop column if exists other_charges;
alter table public.parcel_invoice drop column if exists other_charges_label;
