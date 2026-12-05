-- MADANG order MVP. Fresh-project migration; creates only these two new tables.
-- No DROP/TRUNCATE statements. Public clients never receive table access.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.orders (
  id uuid primary key default extensions.gen_random_uuid(),
  order_number text not null unique,
  tracking_token_hash text not null unique,
  seller_user_id uuid not null references auth.users(id),
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  customer_whatsapp text not null check (customer_whatsapp ~ '^\+?[0-9]{9,16}$'),
  pickup_location text not null check (char_length(pickup_location) between 2 and 160),
  customer_note text not null default '' check (char_length(customer_note) <= 500),
  payment_method text not null check (payment_method in ('mock_qris','cash')),
  payment_status text not null default 'simulation' check (payment_status = 'simulation'),
  status text not null default 'pending_confirmation' check (status in ('pending_confirmation','processing','ready_for_pickup','completed')),
  subtotal_idr integer not null check (subtotal_idr > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_id text not null,
  menu_name text not null,
  unit_price_idr integer not null check (unit_price_idr >= 0),
  quantity integer not null check (quantity between 1 and 30),
  addons jsonb not null default '[]'::jsonb check (jsonb_typeof(addons) = 'array'),
  line_total_idr integer not null check (line_total_idr >= 0)
);

create index if not exists orders_seller_status_created on public.orders(seller_user_id,status,created_at desc);
create index if not exists orders_created on public.orders(created_at desc);
create index if not exists order_items_order_id on public.order_items(order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from public, anon, authenticated;
revoke all on sequence public.order_items_id_seq from public, anon, authenticated;
-- Backend service-role client is server-only; explicit privileges are needed for fresh tables.
grant select, insert, update, delete on public.orders, public.order_items to service_role;
grant usage, select on sequence public.order_items_id_seq to service_role;

-- Seller can inspect only their own store orders through an authenticated client.
-- All mutations go through server handlers; authenticated clients have no UPDATE grants or policy.
drop policy if exists "seller updates own order status" on public.orders;
revoke update on public.orders from public, anon, authenticated;
grant select on public.orders, public.order_items to authenticated;
create policy "seller reads own orders" on public.orders for select to authenticated
  using (auth.uid() = seller_user_id and seller_user_id = 'c2f58c15-f5dd-40dc-b40f-c26339083881'::uuid);
create policy "seller reads own order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.seller_user_id = auth.uid() and o.seller_user_id = 'c2f58c15-f5dd-40dc-b40f-c26339083881'::uuid));
