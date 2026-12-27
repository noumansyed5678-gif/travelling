-- Accounts: customers see their own bookings, owners see and manage all of them.
-- Booking without an account still works; those rows have no user_id.
alter table public.bookings
  add column user_id uuid default auth.uid() references auth.users (id) on delete set null;
create index bookings_user_id_idx on public.bookings (user_id);

-- Owners are added by hand in the SQL editor. Nothing in the app can read or change this list.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table private.owners (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table private.owners enable row level security;
revoke all on private.owners from public, anon, authenticated;

create function private.is_owner() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from private.owners where user_id = (select auth.uid())) $$;
revoke all on function private.is_owner() from public;
grant execute on function private.is_owner() to authenticated;

-- Lets the app ask "am I an owner?" to decide what to show. The policies below do the enforcing.
create function public.is_owner() returns boolean
  language sql stable security invoker set search_path = ''
  as $$ select private.is_owner() $$;
revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

-- user_id is left out of the insert grant, so nobody can book in someone else's name.
grant select on public.bookings to authenticated;
grant insert (weekend, adults, teens, phone, total_kwd) on public.bookings to authenticated;
grant update (status) on public.bookings to authenticated;

create policy "Customers can add their own bookings" on public.bookings
  for insert to authenticated with check (status = 'new' and user_id = (select auth.uid()));
create policy "Customers see their own bookings, owners see all" on public.bookings
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_owner()));
create policy "Owners can change the status" on public.bookings
  for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
