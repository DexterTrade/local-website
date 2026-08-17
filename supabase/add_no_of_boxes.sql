-- ─────────────────────────────────────────────
-- Adds a "number of boxes" field to parcel, entered alongside weight
-- in the admin Orders form.
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

alter table public.parcel
  add column if not exists no_of_boxes integer;
