-- ─────────────────────────────────────────────
-- Lookup table seed data — mirrors production's parcel_status / feight_type
-- rows exactly (same ids, so any parcel/status references line up).
-- Run this AFTER full_schema.sql, in the new/staging project's SQL Editor.
-- ─────────────────────────────────────────────

insert into public.parcel_status (id, code, lable, sort_order) overriding system value values
  (1, 'received',             'RECEIVED',               1),
  (2, 'in_custom',            'IN LOCAL CUSTOMS',        2),
  (3, 'in_transit',           'IN TRANSIT',              3),
  (4, 'at_destination_point', 'ARRIVED AT DESTINATION',  4),
  (5, 'delivery_dispatched',  'OUT FOR DELIVERY',        5),
  (6, 'delivered',            'DELIVERED',               6)
on conflict (id) do nothing;

insert into public.feight_type (id, code, lable, sort_order) overriding system value values
  (1, 'by_air', 'AIR FREIGHT', 1),
  (2, 'by_sea', 'SEA FREIGHT', 2),
  (3, 'by_land', 'LAND FREIGHT', 3)
on conflict (id) do nothing;

-- Keep each identity sequence in sync so future inserts continue after the
-- highest id seeded above instead of colliding with it.
select setval(
  pg_get_serial_sequence('public.parcel_status', 'id'),
  (select max(id) from public.parcel_status)
);
select setval(
  pg_get_serial_sequence('public.feight_type', 'id'),
  (select max(id) from public.feight_type)
);
