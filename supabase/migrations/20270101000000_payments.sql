create table if not exists public.payments (
  order_id text primary key,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount bigint not null check (amount > 0),
  status text not null default 'created' check (status in ('created','paid','failed')),
  updated_at timestamptz not null default now()
);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
