-- POCKETMARKET additive marketplace upgrades.
-- Existing rows and identifiers are preserved. New order numbers are generated atomically in PostgreSQL.
create sequence if not exists public.pm_order_number_seq;

alter table if exists public.orders
  add column if not exists order_number text;

create unique index if not exists orders_order_number_unique
  on public.orders(order_number)
  where order_number is not null;

create or replace function public.assign_pm_order_number()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Ignore caller-supplied values: every new order gets a server-generated reference.
  new.order_number := '#PM01-' || lpad(nextval('public.pm_order_number_seq')::text, 6, '0');
  return new;
end;
$$;

drop trigger if exists trg_assign_pm_order_number on public.orders;
create trigger trg_assign_pm_order_number
before insert on public.orders
for each row execute function public.assign_pm_order_number();

alter table if exists public.categories
  add column if not exists image_path text;

alter table if exists public.banners
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz;

create index if not exists banners_active_schedule_idx
  on public.banners(is_active, starts_at, ends_at, position);

comment on column public.orders.order_number is
  'Server-generated unique public order reference, formatted #PM01-000001.';
comment on column public.categories.image_path is
  'Optional object path in the product-images storage bucket.';
