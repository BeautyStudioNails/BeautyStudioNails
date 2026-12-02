-- Trusted server-side operations. Prices and durations always come from the services table.
create function public.create_booking(p_service_ids uuid[], p_date date, p_time time, p_notes text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_id uuid; v_price numeric; v_dur integer; v_found integer; v_main integer; v_wanted integer;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if p_service_ids is null or cardinality(p_service_ids) = 0 or cardinality(p_service_ids) > 20 then
    raise exception 'no_services'; end if;
  if p_date is null or p_time is null or p_date < current_date or p_date > current_date + 365 then
    raise exception 'invalid_date'; end if;
  if (select count(*) from public.bookings where customer_id = v_uid and status = 'pending') >= 10 then
    raise exception 'too_many_pending'; end if;

  select count(distinct x) into v_wanted from unnest(p_service_ids) x;
  select count(*), coalesce(sum(s.price),0), coalesce(sum(s.duration),0), count(*) filter (where not s.is_addon)
    into v_found, v_price, v_dur, v_main
    from public.services s where s.is_active and s.id in (select distinct unnest(p_service_ids));
  if v_found <> v_wanted then raise exception 'invalid_service'; end if;
  if v_main = 0 then raise exception 'no_main_service'; end if;

  insert into public.bookings (customer_id, appointment_date, appointment_time, total_price, total_duration, notes)
  values (v_uid, p_date, p_time, v_price, v_dur, left(nullif(trim(p_notes), ''), 1000))
  returning id into v_id;                                   -- status defaults to 'pending'

  insert into public.booking_items (booking_id, service_id, name, price, duration)
  select v_id, s.id, s.name, s.price, s.duration
    from public.services s where s.is_active and s.id in (select distinct unnest(p_service_ids));
  return v_id;
end $$;

create function public.cancel_my_booking(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = 'cancelled'
   where id = p_id and customer_id = (select auth.uid()) and status = 'pending';
  if not found then raise exception 'cannot_cancel'; end if;
end $$;

revoke all on function public.create_booking(uuid[], date, time, text) from public, anon;
revoke all on function public.cancel_my_booking(uuid) from public, anon;
grant execute on function public.create_booking(uuid[], date, time, text) to authenticated;
grant execute on function public.cancel_my_booking(uuid) to authenticated;
