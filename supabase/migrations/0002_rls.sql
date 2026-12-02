-- Row Level Security. Authorization is enforced here, never by hidden UI.
alter table public.profiles       enable row level security;
alter table public.services       enable row level security;
alter table public.bookings       enable row level security;
alter table public.booking_items  enable row level security;

-- Start from zero privileges, then grant only what each role needs.
revoke all on public.profiles, public.services, public.bookings, public.booking_items from anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- profiles: read own (admins read all); customers may update ONLY full_name and phone.
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;   -- no column grant on role/email = cannot self-promote
create policy profiles_select_own   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_select_admin on public.profiles for select to authenticated using (public.is_admin());
create policy profiles_update_own   on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- services: public can read active services; only admins write.
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
create policy services_read_active on public.services for select to anon, authenticated using (is_active);
create policy services_admin_all   on public.services for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- bookings: customers read their own; NO insert/update/delete grants for customers (creation goes through create_booking()).
grant select on public.bookings to authenticated;
grant update (status) on public.bookings to authenticated;             -- only usable by admins (policy below)
create policy bookings_select_own   on public.bookings for select to authenticated using (customer_id = (select auth.uid()));
create policy bookings_select_admin on public.bookings for select to authenticated using (public.is_admin());
create policy bookings_update_admin on public.bookings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.booking_items to authenticated;
create policy items_select_own on public.booking_items for select to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_id and b.customer_id = (select auth.uid())));
create policy items_select_admin on public.booking_items for select to authenticated using (public.is_admin());
