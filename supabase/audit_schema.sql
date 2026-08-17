-- ─────────────────────────────────────────────
-- READ-ONLY. Run this on production FIRST and keep the output.
-- It tells you exactly what state the database is in, so you know what
-- migrate_production.sql will actually change.
-- ─────────────────────────────────────────────

-- 1. Which of our tables exist?
select 'TABLE' as kind, table_name,
       case when table_name in ('parcel','parcel_history','parcel_invoice',
                                'countries','parcel_status','feight_type')
            then 'expected' else 'extra' end as note
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- 2. Columns + types on the tables we touch
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in ('parcel','parcel_invoice','parcel_history')
order by table_name, ordinal_position;

-- 3. Row counts (how much real data is at stake).
--    Driven off information_schema so a missing table is reported rather
--    than raising "relation does not exist".
with expected(name) as (
  values ('parcel'), ('parcel_history'), ('parcel_invoice'),
         ('countries'), ('parcel_status'), ('feight_type')
)
select e.name as table_name,
       case
         when t.table_name is null then 'MISSING — will be created'
         else (xpath(
                 '/row/cnt/text()',
                 query_to_xml(format('select count(*) as cnt from public.%I', t.table_name),
                              false, true, '')
               ))[1]::text
       end as rows
from expected e
left join information_schema.tables t
  on t.table_schema = 'public' and t.table_name = e.name
order by e.name;

-- 4. Are there legacy invoice charge values that must be folded into
--    misc_charges before those columns are dropped?
do $$
declare n int;
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='parcel_invoice'
               and column_name='customs_handling') then
    execute 'select count(*) from public.parcel_invoice
             where coalesce(customs_handling,0) + coalesce(packing_fee,0)
                 + coalesce(other_charges,0) > 0' into n;
    raise notice 'parcel_invoice rows with legacy charges to merge: %', n;
  else
    raise notice 'legacy charge columns not present — nothing to merge';
  end if;
end $$;

-- 5. Weights that will NOT survive the text -> numeric conversion
--    (anything with no digits becomes NULL)
do $$
declare n int;
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='parcel'
               and column_name='weight' and data_type in ('text','character varying')) then
    execute $q$ select count(*) from public.parcel
                where nullif(regexp_replace(coalesce(weight::text,''),'[^0-9.]','','g'),'') is null $q$
      into n;
    raise notice 'parcel rows whose weight cannot be parsed to a number: %', n;
  else
    raise notice 'weight is already numeric — no conversion needed';
  end if;
end $$;
