grant execute on function private.next_order_number() to authenticated, service_role;
create table if not exists private.track_attempts(key text not null, at timestamptz not null default now());
create index if not exists track_attempts_key_at on private.track_attempts(key, at);
alter table private.track_attempts enable row level security;
create or replace function public.track_order(p_number text, p_phone text) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare ph text:=right(regexp_replace(coalesce(p_phone,''),'\D','','g'),10); num text:=upper(trim(coalesce(p_number,''))); r jsonb;
begin
  if length(ph)<10 or length(num) not between 8 and 30 then return null; end if;
  perform pg_advisory_xact_lock(hashtext('track:'||ph));
  delete from private.track_attempts where at<now()-interval '1 hour';
  if (select count(*) from private.track_attempts where key='p:'||ph)>=10
     or (select count(*) from private.track_attempts where key='o:'||num)>=10 then
    raise exception 'Too many tracking attempts. Please try later'; end if;
  insert into private.track_attempts(key) values('p:'||ph),('o:'||num);
  select public.order_json(id)-'address' into r from public.orders
    where order_number=num and right(regexp_replace(shipping_address->>'phone','\D','','g'),10)=ph;
  return r;
end $$;
