-- ─────────────────────────────────────────────
-- Switches tracking-code generation from a sequential trailing number
-- (…, DEX0802601, DEX0802602, DEX0802603, guessable in order) to a random
-- one, so a customer can't infer other customers' tracking codes.
--
-- Format stays DEX + MM (creation month) + "0" + YY (creation year) + "0",
-- same as before (keeps the at-a-glance date/year), but the trailing part
-- is now 6 random characters instead of an incrementing counter, e.g.
-- DEX080260XK4P9Q. Existing tracking codes are NOT changed — this only
-- affects orders created from now on.
--
-- Run this once in the Supabase SQL Editor.
-- ─────────────────────────────────────────────

-- Avoids 0/O/1/I/L so a human reading a printed invoice out loud doesn't
-- mistake similar-looking characters.
create or replace function public.random_tracking_suffix(len int default 6)
returns text
language sql
as $$
  select string_agg(
    substr(chars, (random() * length(chars))::int + 1, 1),
    ''
  )
  from (select 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' as chars) c,
       generate_series(1, len);
$$;

create or replace function public.set_parcel_tracking_code()
returns trigger
language plpgsql
as $$
declare
  candidate text;
  tries int := 0;
begin
  if new.tracking_code is null then
    loop
      candidate := 'DEX'
        || to_char(new.created_at, 'MM')
        || '0'
        || to_char(new.created_at, 'YY')
        || '0'
        || public.random_tracking_suffix(6);
      tries := tries + 1;
      exit when tries > 20
        or not exists (select 1 from public.parcel where tracking_code = candidate);
    end loop;
    new.tracking_code := candidate;
  end if;
  return new;
end;
$$;

-- Trigger itself is unchanged (still fires the same function), left here
-- for clarity in case this file is ever run against a fresh database.
drop trigger if exists trg_set_parcel_tracking_code on public.parcel;
create trigger trg_set_parcel_tracking_code
before insert on public.parcel
for each row
execute function public.set_parcel_tracking_code();
