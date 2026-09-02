-- ─────────────────────────────────────────────
-- Adds a third freight type, Land, alongside the existing Air/Sea rows.
-- feight_type has no unique constraint on `code`, so this guards against
-- duplicates with a `where not exists` instead of `on conflict`.
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

insert into public.feight_type (code, lable, sort_order)
select 'by_land', 'LAND FREIGHT', 3
where not exists (select 1 from public.feight_type where code = 'by_land');
