-- BeautyStudioNails: schema. Review, then run in Supabase > SQL Editor (in order 0001 -> 0004).
create extension if not exists pgcrypto;
create type public.user_role as enum ('customer','admin');
create type public.booking_status as enum ('pending','confirmed','completed','cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null,
  phone text check (phone is null or char_length(phone) <= 32),
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);
create unique index profiles_email_key on public.profiles (lower(email));

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 400),
  price numeric(12,2) not null check (price >= 0),
  duration integer not null check (duration between 1 and 720),   -- minutes
  category text not null,
  is_addon boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index services_active_idx on public.services (is_active, category, sort_order);

-- A booking can hold several services, so line items live in booking_items (not a single service_id).
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  appointment_date date not null,
  appointment_time time not null,
  total_price numeric(12,2) not null check (total_price >= 0),
  total_duration integer not null check (total_duration > 0),
  notes text check (notes is null or char_length(notes) <= 1000),
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index bookings_customer_idx on public.bookings (customer_id, appointment_date desc);
create index bookings_status_idx on public.bookings (status, appointment_date);

create table public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  name text not null,                       -- snapshots, so later price edits never rewrite history
  price numeric(12,2) not null check (price >= 0),
  duration integer not null check (duration > 0)
);
create index booking_items_booking_idx on public.booking_items (booking_id);

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();

-- Every new auth user gets a profile with role 'customer'. Role is NEVER read from user metadata.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email,
          left(coalesce(new.raw_user_meta_data->>'full_name',''), 120),
          left(nullif(new.raw_user_meta_data->>'phone',''), 32));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
