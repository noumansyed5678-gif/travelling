-- Bookings are now added by the website's server, which proves itself with its secret (PAYMENT_DB_SECRET).
-- This file only adds things, so the older website keeps working after it is applied.

-- Who booked recently, to stop floods. Holds a keyed hash, never the address itself, for one day.
create table private.booking_visits (
  visitor text not null,
  at timestamptz not null default now()
);
create index booking_visits_visitor_idx on private.booking_visits (visitor, at);
create index bookings_created_at_idx on public.bookings (created_at);
alter table private.booking_visits enable row level security;
revoke all on private.booking_visits from public, anon, authenticated;

-- Returns 'saved', or 'limited' if this visitor or phone number has booked too often.
create function private.create_booking(
  p_secret text, p_id uuid, p_weekend date, p_adults smallint, p_teens smallint,
  p_phone text, p_total_kwd numeric, p_ip inet)
  returns text
  language plpgsql security definer set search_path = ''
  as $$
  declare
    v_visitor text;
  begin
    if not private.is_server(p_secret) then
      raise exception 'not allowed' using errcode = '42501';
    end if;
    -- One home or phone can hold many IPv6 addresses, so those count by network.
    v_visitor := encode(sha256(convert_to(p_secret || coalesce(
      case when family(p_ip) = 6 then network(set_masklen(p_ip, 64))::text else host(p_ip) end,
      'unknown'), 'UTF8')), 'hex');

    -- One at a time, so bookings sent together can't slip past the limits.
    lock table private.booking_visits in share row exclusive mode;
    delete from private.booking_visits where at < now() - interval '1 day';
    -- 10 an hour, because people on one mobile network or Wi-Fi can share an address.
    if (select count(*) from private.booking_visits
        where visitor = v_visitor and at > now() - interval '1 hour') >= 10
      or (select count(*) from public.bookings
        where created_at > now() - interval '1 day' and ltrim(phone, '+') = ltrim(p_phone, '+')) >= 3
    then
      return 'limited';
    end if;

    insert into private.booking_visits (visitor) values (v_visitor);
    insert into public.bookings (id, weekend, adults, teens, phone, total_kwd, user_id)
      values (p_id, p_weekend, p_adults, p_teens, p_phone, p_total_kwd, (select auth.uid()));
    return 'saved';
  end $$;
revoke all on function private.create_booking(text, uuid, date, smallint, smallint, text, numeric, inet) from public;
grant execute on function private.create_booking(text, uuid, date, smallint, smallint, text, numeric, inet) to anon, authenticated;

create function public.create_booking(
  p_secret text, p_id uuid, p_weekend date, p_adults smallint, p_teens smallint,
  p_phone text, p_total_kwd numeric, p_ip inet)
  returns text
  language sql security invoker set search_path = ''
  as $$ select private.create_booking(p_secret, p_id, p_weekend, p_adults, p_teens, p_phone, p_total_kwd, p_ip) $$;
revoke all on function public.create_booking(text, uuid, date, smallint, smallint, text, numeric, inet) from public;
grant execute on function public.create_booking(text, uuid, date, smallint, smallint, text, numeric, inet) to anon, authenticated;
