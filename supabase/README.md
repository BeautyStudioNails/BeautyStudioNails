# BeautyStudioNails: accounts, bookings and admin (Supabase)

## Architecture
Static website (`index.html`) + Supabase (Auth, Postgres, Row Level Security). The browser only holds the public project URL and **anon** key.
Security is enforced in the database: RLS policies, column-level grants, and two trusted RPCs (`create_booking`, `cancel_my_booking`).
Customers have no INSERT/UPDATE grants on bookings and cannot update `profiles.role` (no column grant). Admin = `profiles.role = 'admin'`,
which can only be set from the SQL Editor or the local service-role script.

## Setup (in order)
1. Create a project at supabase.com. Authentication > Providers > Email: keep "Confirm email" ON.
2. SQL Editor: run `supabase/migrations/0001` to `0004` in order. (0004 seeds PLACEHOLDER services; edit prices in the admin dashboard.)
3. Authentication > URL Configuration: set Site URL (and Redirect URLs) to the address where the site is hosted (needed for confirm and reset links).
4. Open `index.html`, set `CONFIG.supabaseUrl` and `CONFIG.supabaseAnonKey` (Project Settings > API: "anon public"). Never the service_role key.
5. Admin: invite `admin@beautystudionails.com` (Authentication > Users > Invite), then run `supabase/admin_setup.sql`. Or run `scripts/setup-accounts.mjs` locally (it also creates the demo customer and prints its random password).
6. Test as customer and as admin with the checklist below, then deploy.

## Hosting
GitHub Pages / Netlify / any static host works: the page runs in the browser and talks to Supabase directly. The anon key is public by design; RLS is what protects data.
Do not commit `.env` files or the service_role key. The page published inside Claude cannot reach Supabase (its content-security policy blocks it); host it yourself.

## Verify RLS before launch (SQL Editor, "Run as" a user, or the client)
- Customer A cannot select Customer B's bookings or profile.
- `update profiles set role='admin' where id = auth.uid()` as a customer fails (permission denied).
- Customer `insert into bookings ...` fails; `rpc('create_booking')` succeeds with status pending and server-computed price.
- Customer cannot set status to confirmed/completed; can only cancel their own pending booking.
- Anonymous users can read only active services.
- Admin can read all bookings/profiles, update status, edit services.
