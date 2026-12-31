-- Nobody can add a booking except through create_booking, which needs the server's secret.
-- Apply this only AFTER the website that uses create_booking is live. The older website stops taking bookings.
drop policy "Visitors can add bookings" on public.bookings;
drop policy "Customers can add their own bookings" on public.bookings;
revoke insert on public.bookings from anon, authenticated;
