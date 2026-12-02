-- Run ONCE in the SQL Editor (runs as a privileged role; the website can never run this).
-- 1) Dashboard > Authentication > Users > "Invite user" with admin@beautystudionails.com
--    (the admin chooses their own password from the email link; no password is ever written in code).
-- 2) After the invited user exists, promote them:
update public.profiles set role = 'admin' where lower(email) = 'admin@beautystudionails.com';
-- 3) Verify exactly one admin:
select email, role from public.profiles where role = 'admin';
