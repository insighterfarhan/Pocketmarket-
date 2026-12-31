-- backfill: firing the trigger moves any remaining public cost into private.product_costs
update public.products set cost_price=cost_price where cost_price is not null;

create or replace function public.admin_product_costs()
returns table(product_id uuid, cost_price numeric)
language plpgsql stable security definer set search_path='' as $$
begin
  if not coalesce(private.is_citymart_admin(),false) then
    raise exception 'Admin only' using errcode='42501';
  end if;
  return query select c.product_id,c.cost_price from private.product_costs c;
end $$;
revoke all on function public.admin_product_costs() from public,anon;
grant execute on function public.admin_product_costs() to authenticated;
