-- CityMart guest product enquiry support. Applied to the connected CityMart project.
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique default ('ENQ-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_sku text,
  product_image_url text,
  product_url text,
  selected_variant jsonb not null default '{}'::jsonb,
  product_price numeric(12,2) not null default 0 check (product_price >= 0),
  quantity integer not null default 1 check (quantity between 1 and 99),
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  mobile text not null check (mobile ~ '^[0-9+() -]{8,20}$'),
  email text,
  city text not null check (length(trim(city)) between 2 and 100),
  message text,
  status text not null default 'new' check (status in ('new','contacted','quoted','closed','spam')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_created_at_idx on public.enquiries(created_at desc);
create index if not exists enquiries_status_idx on public.enquiries(status);
alter table public.enquiries enable row level security;
drop policy if exists enquiries_public_submit on public.enquiries;
create policy enquiries_public_submit on public.enquiries for insert to anon, authenticated
with check (status = 'new' and length(trim(full_name)) between 2 and 120 and mobile ~ '^[0-9+() -]{8,20}$');
drop policy if exists enquiries_admin_manage on public.enquiries;
create policy enquiries_admin_manage on public.enquiries for all to authenticated
using ((select private.is_citymart_admin()))
with check ((select private.is_citymart_admin()));
grant select, insert, update, delete on public.enquiries to authenticated;
grant insert on public.enquiries to anon;
