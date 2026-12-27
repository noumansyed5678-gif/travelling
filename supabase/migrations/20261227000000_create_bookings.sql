-- Bookings from the website. Visitors can add a booking but never read, change or delete one.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'confirmed', 'cancelled')),
  weekend date not null check (extract(isodow from weekend) = 5), -- the Friday
  adults smallint not null check (adults between 1 and 10),
  teens smallint not null check (teens between 0 and 10),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  total_kwd numeric(10, 3) check (total_kwd >= 0) -- empty until prices are set
);

alter table public.bookings enable row level security;

revoke all on public.bookings from anon, authenticated;
grant insert (weekend, adults, teens, phone, total_kwd) on public.bookings to anon;

create policy "Visitors can add bookings" on public.bookings
  for insert to anon with check (status = 'new');
