-- cost price lives in a private table; public column stays (so select * still works) but is always null
create table if not exists private.product_costs(product_id uuid primary key, cost_price numeric not null);
alter table private.product_costs enable row level security;
create or replace function private.hide_cost_price() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.cost_price is not null then
    insert into private.product_costs values(new.id,new.cost_price) on conflict(product_id) do update set cost_price=excluded.cost_price;
    new.cost_price:=null;
  end if;
  return new;
end $$;
create trigger products_hide_cost before insert or update on public.products for each row execute function private.hide_cost_price();

-- signed-out visitors can read reviews, but not who wrote them
revoke select on public.reviews from anon;
do $$ begin execute (select format('grant select (%s) on public.reviews to anon', string_agg(quote_ident(column_name),',')) from information_schema.columns where table_schema='public' and table_name='reviews' and column_name<>'user_id'); end $$;

-- admin must also have a confirmed email
create or replace function private.is_citymart_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from auth.users u join private.admin_allowlist a on a.email=lower(u.email)
    where u.id=(select auth.uid()) and u.email_confirmed_at is not null) $$;

-- server-side limits on public submissions and orders
create table if not exists private.submissions(key text not null, at timestamptz not null default now());
create index if not exists submissions_key_at on private.submissions(key,at);
alter table private.submissions enable row level security;
create or replace function private.limit_submissions() returns trigger language plpgsql security definer set search_path='' as $$
declare ip text:=trim(split_part(coalesce(nullif(current_setting('request.headers',true),'')::json->>'x-forwarded-for',''),',',1));
  k text; ph text; cap int:=tg_argv[0]::int;
begin
  if private.is_citymart_admin() then return new; end if;
  if tg_table_name='orders' then
    ph:=right(regexp_replace(coalesce(new.shipping_address->>'phone',''),'\D','','g'),10);
    if length(ph)<10 then raise exception 'Enter a valid 10-digit mobile number'; end if;
    perform pg_advisory_xact_lock(hashtext('order:'||ph));
    if (select count(*) from public.orders where placed_at>now()-interval '1 hour'
        and right(regexp_replace(shipping_address->>'phone','\D','','g'),10)=ph)>=5 then
      raise exception 'Too many orders from this number. Please try later'; end if;
  end if;
  if ip<>'' then
    k:=tg_table_name||':'||ip;
    perform pg_advisory_xact_lock(hashtext(k));
    delete from private.submissions where at<now()-interval '1 hour';
    if (select count(*) from private.submissions where key=k)>=cap then raise exception 'Too many requests. Please try later'; end if;
    insert into private.submissions(key) values(k);
  end if;
  return new;
end $$;
create trigger orders_limit before insert on public.orders for each row execute function private.limit_submissions('20');
create trigger enquiries_limit before insert on public.enquiries for each row execute function private.limit_submissions('10');
create trigger newsletter_limit before insert on public.newsletter_subscribers for each row execute function private.limit_submissions('5');
create trigger contact_limit before insert on public.contact_messages for each row execute function private.limit_submissions('5');
