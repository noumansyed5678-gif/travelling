-- One open payment page per booking, and a record of any second payment so it can be refunded.
-- This file only adds things, so the older website keeps working after it is applied.
alter table public.bookings
  add column extra_paid_kwd numeric(10, 3) check (extra_paid_kwd > 0); -- paid again by mistake: refund this

create table private.payment_pages (
  booking_id uuid primary key references public.bookings (id) on delete cascade,
  url text not null,
  expires_at timestamptz not null
);
create table private.extra_payments (
  payment_id text primary key,
  booking_id uuid not null references public.bookings (id) on delete cascade,
  paid_kwd numeric(10, 3) not null,
  at timestamptz not null default now()
);
create index extra_payments_booking_id_idx on private.extra_payments (booking_id);
alter table private.payment_pages enable row level security;
alter table private.extra_payments enable row level security;
revoke all on private.payment_pages, private.extra_payments from public, anon, authenticated;

-- Returns the booking's open payment page, if it has one. Given a new page, keeps it only if no other is open,
-- so two clicks at the same moment still lead to the same page.
create function private.payment_page(p_secret text, p_booking uuid, p_url text, p_expires_at timestamptz)
  returns text
  language plpgsql security definer set search_path = ''
  as $$ begin
    if not private.is_server(p_secret) then
      raise exception 'not allowed' using errcode = '42501';
    end if;
    if p_url is not null then
      insert into private.payment_pages as page (booking_id, url, expires_at)
        values (p_booking, p_url, p_expires_at)
        on conflict (booking_id) do update set url = excluded.url, expires_at = excluded.expires_at
        where page.expires_at <= now();
    end if;
    return (select url from private.payment_pages where booking_id = p_booking and expires_at > now());
  end $$;

-- As before, but a second payment is now kept for a refund instead of only being refused.
create or replace function private.record_payment(p_secret text, p_booking uuid, p_payment_id text, p_paid_kwd numeric)
  returns boolean
  language plpgsql security definer set search_path = ''
  as $$ declare
    v_first text;
  begin
    if not private.is_server(p_secret) then
      raise exception 'not allowed' using errcode = '42501';
    end if;
    -- Locks the booking, so two reports of payments wait for each other.
    select payment_id into v_first from public.bookings where id = p_booking for update;
    if not found then
      raise exception 'no such booking';
    end if;
    if v_first is null then
      update public.bookings set paid_kwd = p_paid_kwd, payment_id = p_payment_id, paid_at = now()
        where id = p_booking;
      return true;
    end if;
    if v_first = p_payment_id then
      return true; -- the same payment reported again
    end if;
    insert into private.extra_payments (payment_id, booking_id, paid_kwd)
      values (p_payment_id, p_booking, p_paid_kwd) on conflict do nothing;
    update public.bookings set extra_paid_kwd =
      (select sum(paid_kwd) from private.extra_payments where booking_id = p_booking) where id = p_booking;
    return false;
  end $$;

create function public.payment_page(p_secret text, p_booking uuid, p_url text, p_expires_at timestamptz)
  returns text
  language sql security invoker set search_path = ''
  as $$ select private.payment_page(p_secret, p_booking, p_url, p_expires_at) $$;
revoke all on function private.payment_page(text, uuid, text, timestamptz) from public;
revoke all on function public.payment_page(text, uuid, text, timestamptz) from public, authenticated;
grant execute on function private.payment_page(text, uuid, text, timestamptz) to anon;
grant execute on function public.payment_page(text, uuid, text, timestamptz) to anon;
