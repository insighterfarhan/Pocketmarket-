create table if not exists private.order_counters(day date primary key, last_no int not null);
alter table private.order_counters enable row level security;
create or replace function private.next_order_number() returns text language plpgsql security definer set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Kolkata')::date; n int;
begin
  insert into private.order_counters as c(day,last_no) values(d,1)
  on conflict(day) do update set last_no=c.last_no+1 returning last_no into n;
  return 'PM-'||to_char(d,'YYYYMMDD')||'-'||lpad(n::text,greatest(6,length(n::text)),'0');
end $$;
revoke all on function private.next_order_number() from public, anon, authenticated;
alter table public.orders alter column order_number set default private.next_order_number();
create or replace function public.track_order(p_number text, p_phone text) returns jsonb language sql stable security definer set search_path='' as $$
  select public.order_json(id) from public.orders
  where order_number=upper(trim(p_number))
    and length(regexp_replace(p_phone,'\D','','g'))>=10
    and right(regexp_replace(shipping_address->>'phone','\D','','g'),10)=right(regexp_replace(p_phone,'\D','','g'),10)
$$;
