-- Payments. Only the website's server can record one, using a secret that visitors never see.
alter table public.bookings
  add column paid_kwd numeric(10, 3) check (paid_kwd > 0),
  add column payment_id text unique,
  add column paid_at timestamptz;

-- The server picks the booking's id so it can start a payment for it.
grant insert (id) on public.bookings to anon, authenticated;

-- Holds only the SHA-256 of the server's secret (PAYMENT_DB_SECRET). Set it by hand:
--   insert into private.payment_secret (hash) values ('<sha256 of the secret, in hex>');
create table private.payment_secret (
  only_row boolean primary key default true check (only_row),
  hash text not null
);
alter table private.payment_secret enable row level security;
revoke all on private.payment_secret from public, anon, authenticated;

create function private.is_server(p_secret text) returns boolean
  language sql stable set search_path = ''
  as $$ select exists (
    select 1 from private.payment_secret
    where hash = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')) $$;
revoke all on function private.is_server(text) from public;

-- What an unpaid booking owes. Returns nothing if it is paid, cancelled or unknown.
create function private.payment_due(p_secret text, p_booking uuid)
  returns table (weekend date, adults smallint, teens smallint, total_kwd numeric)
  language sql stable security definer set search_path = ''
  as $$ select b.weekend, b.adults, b.teens, b.total_kwd from public.bookings b
    where b.id = p_booking and b.paid_at is null and b.status <> 'cancelled'
      and private.is_server(p_secret) $$;

-- Marks a booking paid once. True if this payment is the one on record.
create function private.record_payment(p_secret text, p_booking uuid, p_payment_id text, p_paid_kwd numeric)
  returns boolean
  language plpgsql security definer set search_path = ''
  as $$ begin
    if not private.is_server(p_secret) then
      raise exception 'not allowed' using errcode = '42501';
    end if;
    update public.bookings set paid_kwd = p_paid_kwd, payment_id = p_payment_id, paid_at = now()
      where id = p_booking and paid_at is null;
    return exists (select 1 from public.bookings where id = p_booking and payment_id = p_payment_id);
  end $$;

revoke all on function private.payment_due(text, uuid) from public;
revoke all on function private.record_payment(text, uuid, text, numeric) from public;
grant usage on schema private to anon;
grant execute on function private.payment_due(text, uuid) to anon;
grant execute on function private.record_payment(text, uuid, text, numeric) to anon;

create function public.payment_due(p_secret text, p_booking uuid)
  returns table (weekend date, adults smallint, teens smallint, total_kwd numeric)
  language sql stable security invoker set search_path = ''
  as $$ select * from private.payment_due(p_secret, p_booking) $$;
create function public.record_payment(p_secret text, p_booking uuid, p_payment_id text, p_paid_kwd numeric)
  returns boolean
  language sql security invoker set search_path = ''
  as $$ select private.record_payment(p_secret, p_booking, p_payment_id, p_paid_kwd) $$;
revoke all on function public.payment_due(text, uuid) from public, authenticated;
revoke all on function public.record_payment(text, uuid, text, numeric) from public, authenticated;
grant execute on function public.payment_due(text, uuid) to anon;
grant execute on function public.record_payment(text, uuid, text, numeric) to anon;
