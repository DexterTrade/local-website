-- ─────────────────────────────────────────────
-- Adds a dimensional (volumetric) weight field to parcel, entered
-- manually alongside weight / no_of_boxes / weight_per_box in the
-- admin Orders form.
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

alter table public.parcel
  add column if not exists dim_weight text;
