alter table public.orders alter column order_number set default ('CM-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)));
create or replace function public.track_order(p_number text, p_phone text) returns jsonb language sql stable security definer set search_path='' as $$
  select public.order_json(id) from public.orders where order_number=trim(p_number) and shipping_address->>'phone'=trim(p_phone) $$;
-- private.order_counters is kept so numbers are never reused.
