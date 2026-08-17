-- ─────────────────────────────────────────────
-- Store weights as real numbers plus a unit, instead of free text.
--
-- Before: parcel.weight = '7kg', parcel.dim_weight = '6kg'  (text)
-- After : parcel.weight = 7, parcel.dim_weight = 6          (numeric)
--         parcel.weight_unit = 'kg'                         (new)
--
-- Prices (parcel_invoice.rate_per_kg / misc_charges / total_amount) and
-- parcel.no_of_boxes are already numeric — nothing to do there.
--
-- The USING clauses strip any unit suffix that was typed into the old text
-- columns ('7kg' -> 7, '5.5 lbs' -> 5.5). Anything with no digits at all
-- becomes NULL, which is why weight also drops its NOT NULL.
--
-- NOTE: this is a type change and is not reversible — take a backup first
-- if you are running it against production.
-- ─────────────────────────────────────────────

-- 1. unit column (kg by default, matching how rates are quoted)
alter table public.parcel
  add column if not exists weight_unit text not null default 'kg';

alter table public.parcel drop constraint if exists parcel_weight_unit_check;
alter table public.parcel
  add constraint parcel_weight_unit_check check (weight_unit in ('kg', 'lb', 'oz'));

-- 2. weight: text -> numeric
alter table public.parcel alter column weight drop not null;

alter table public.parcel
  alter column weight type numeric
  using nullif(regexp_replace(coalesce(weight::text, ''), '[^0-9.]', '', 'g'), '')::numeric;

-- 3. dim_weight: text -> numeric
alter table public.parcel
  alter column dim_weight type numeric
  using nullif(regexp_replace(coalesce(dim_weight::text, ''), '[^0-9.]', '', 'g'), '')::numeric;
