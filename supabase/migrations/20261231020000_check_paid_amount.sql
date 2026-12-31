-- A payment only marks a booking paid if it matches the booking's total.
-- Any other payment is kept in extra_payments and shown to the owner as a refund.
-- Works with the older website too, so it can be applied before or after the new one is live.
create or replace function private.record_payment(p_secret text, p_booking uuid, p_payment_id text, p_paid_kwd numeric)
  returns boolean
  language plpgsql security definer set search_path = ''
  as $$ declare
    v_first text;
    v_total numeric;
  begin
    if not private.is_server(p_secret) then
      raise exception 'not allowed' using errcode = '42501';
    end if;
    -- Locks the booking, so two reports of payments wait for each other.
    select payment_id, total_kwd into v_first, v_total from public.bookings where id = p_booking for update;
    if not found then
      raise exception 'no such booking';
    end if;
    if v_first = p_payment_id then
      return true; -- the same payment reported again
    end if;
    if v_first is null and p_paid_kwd = v_total then
      update public.bookings set paid_kwd = p_paid_kwd, payment_id = p_payment_id, paid_at = now()
        where id = p_booking;
      return true;
    end if;
    -- Already paid, or the wrong amount.
    insert into private.extra_payments (payment_id, booking_id, paid_kwd)
      values (p_payment_id, p_booking, p_paid_kwd) on conflict do nothing;
    update public.bookings set extra_paid_kwd =
      (select sum(paid_kwd) from private.extra_payments where booking_id = p_booking) where id = p_booking;
    return false;
  end $$;
