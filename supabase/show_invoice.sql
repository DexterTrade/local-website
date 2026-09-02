-- ─────────────────────────────────────────────
-- Lets the admin control, per parcel, whether the public /track/[id]
-- page shows just the tracking/status timeline or the timeline plus
-- the full invoice document. Defaults to true (current behaviour)
-- for all existing rows.
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

alter table public.parcel
  add column if not exists show_invoice boolean not null default true;
