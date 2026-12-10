-- ==========================================================================
-- GlowSkin — Supabase schema, security policies and transactional RPCs
-- Run this file first in the Supabase SQL editor, then 02_seed.sql.
-- Safe to re-run: tables use IF NOT EXISTS, functions use CREATE OR REPLACE,
-- policies are dropped and recreated.
--
-- Secrets: this project only ever uses the public anon/publishable key in the
-- browser. All privileged logic lives in SECURITY DEFINER functions below.
-- ==========================================================================

create extension if not exists pgcrypto;

-- --------------------------------------------------------------------------
-- 1. Tables
-- --------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null default 'skincare'
    check (category in ('skincare', 'serums', 'daily-care', 'lip-care', 'hair-care', 'bundles')),
  short_description text not null default '',
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  original_price numeric(10, 2) check (original_price is null or original_price >= 0),
  images text[] not null default '{}',
  ingredients text[] not null default '{}',
  benefits text[] not null default '{}',
  skin_type text not null default '',
  concern text not null default '',
  size text not null default '',
  how_to text not null default '',
  rating numeric(3, 2) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  bestseller boolean not null default false,
  is_new boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.shipping_methods (
  id text primary key,
  label text not null,
  fee numeric(10, 2) not null default 0 check (fee >= 0),
  min_days integer not null default 3 check (min_days >= 0),
  max_days integer not null default 5 check (max_days >= min_days),
  free_threshold numeric(10, 2) check (free_threshold is null or free_threshold >= 0),
  blurb text not null default '',
  active boolean not null default true
);

create table if not exists public.coupons (
  code text primary key,
  type text not null default 'percent' check (type in ('percent', 'shipping')),
  value numeric(10, 2) not null default 0 check (value >= 0),
  label text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.wishlist (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.orders (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  request_id text not null,
  customer jsonb not null,
  shipping_address jsonb not null,
  subtotal numeric(12, 2) not null default 0,
  discount numeric(12, 2) not null default 0,
  shipping_fee numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) not null default 0,
  coupon_code text,
  payment_method text not null,
  delivery_method text not null,
  delivery_label text not null default '',
  eta_label text not null default '',
  order_status text not null default 'processing'
    check (order_status in ('processing', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint orders_request_unique unique (user_id, request_id)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  product_id text references public.products (id) on delete set null,
  product_name text not null default '',
  image_url text not null default '',
  size text not null default '',
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  product_id text not null references public.products (id) on delete cascade,
  author_name text not null default 'GlowSkin client',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  constraint reviews_user_product_unique unique (user_id, product_id)
);

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (order_status);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);
create index if not exists products_category_idx on public.products (category) where active;

-- --------------------------------------------------------------------------
-- 2. Helpers and profile bootstrap
-- --------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cart_items_touch on public.cart_items;
create trigger cart_items_touch
  before update on public.cart_items
  for each row execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- --------------------------------------------------------------------------
-- 3. Account RPCs
-- --------------------------------------------------------------------------

create or replace function public.update_my_profile(p_full_name text, p_phone text)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.profiles;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  update public.profiles
     set full_name = left(coalesce(p_full_name, ''), 120),
         phone = left(coalesce(p_phone, ''), 40)
   where id = auth.uid()
  returning * into result;

  if result.id is null then
    raise exception 'PROFILE_MISSING';
  end if;

  return result;
end;
$$;

create or replace function public.replace_my_cart(p_items jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'INVALID_ITEM';
  end if;

  delete from public.cart_items where user_id = uid;

  insert into public.cart_items (user_id, product_id, quantity)
  select uid, grouped.product_id, grouped.quantity
  from (
    select item ->> 'product_id' as product_id,
           max(least(99, greatest(1, coalesce((item ->> 'quantity')::int, 1)))) as quantity
    from jsonb_array_elements(p_items) item
    group by 1
  ) grouped
  join public.products p on p.id = grouped.product_id and p.active
  where grouped.product_id is not null;
exception
  when invalid_text_representation or numeric_value_out_of_range then
    raise exception 'INVALID_ITEM';
end;
$$;

create or replace function public.replace_my_wishlist(p_ids text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  delete from public.wishlist where user_id = uid;

  insert into public.wishlist (user_id, product_id)
  select uid, p.id
  from public.products p
  where p.id = any(coalesce(p_ids, array[]::text[])) and p.active
  on conflict do nothing;
end;
$$;

-- --------------------------------------------------------------------------
-- 4. Reviews
-- --------------------------------------------------------------------------

create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pid text := coalesce(new.product_id, old.product_id);
begin
  update public.products p
     set review_count = (select count(*) from public.reviews r where r.product_id = pid),
         rating = coalesce((
           select round(avg(r.rating)::numeric, 2)
           from public.reviews r where r.product_id = pid
         ), 0)
   where p.id = pid;
  return null;
end;
$$;

drop trigger if exists reviews_refresh_rating on public.reviews;
create trigger reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_product_rating();

create or replace function public.submit_review(p_product_id text, p_rating integer, p_comment text)
returns public.reviews
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  author text;
  result public.reviews;
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'INVALID_RATING';
  end if;
  if length(trim(coalesce(p_comment, ''))) < 4 then
    raise exception 'INVALID_REVIEW';
  end if;
  if not exists (select 1 from public.products where id = p_product_id and active) then
    raise exception 'PRODUCT_UNAVAILABLE';
  end if;

  select coalesce(nullif(full_name, ''), split_part(email, '@', 1), 'GlowSkin client')
    into author
  from public.profiles
  where id = uid;

  insert into public.reviews (user_id, product_id, rating, comment, author_name)
  values (uid, p_product_id, p_rating, left(trim(p_comment), 1000), coalesce(author, 'GlowSkin client'))
  on conflict (user_id, product_id) do update
    set rating = excluded.rating,
        comment = excluded.comment,
        author_name = excluded.author_name,
        created_at = now()
  returning * into result;

  return result;
end;
$$;

-- --------------------------------------------------------------------------
-- 5. Secure order placement
--    Prices, discounts, shipping and stock are resolved from the database.
--    The browser can only send product IDs, quantities and choices.
-- --------------------------------------------------------------------------

create or replace function public.add_business_days(p_start date, p_days integer)
returns date
language plpgsql
immutable
as $$
declare
  d date := p_start;
  remaining integer := greatest(0, coalesce(p_days, 0));
begin
  while remaining > 0 loop
    d := d + 1;
    if extract(isodow from d) < 6 then
      remaining := remaining - 1;
    end if;
  end loop;
  return d;
end;
$$;

create or replace function public.place_order(
  p_request_id text,
  p_items jsonb,
  p_payment_method text,
  p_delivery_method text,
  p_coupon text,
  p_address jsonb,
  p_customer jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  new_id text;
  existing_id text;
  method public.shipping_methods%rowtype;
  coupon public.coupons%rowtype;
  prod public.products%rowtype;
  line record;
  subtotal numeric(12, 2) := 0;
  discount numeric(12, 2) := 0;
  shipping numeric(12, 2) := 0;
  total numeric(12, 2) := 0;
  eta text;
  cleaned jsonb;
  address_json jsonb;
  customer_json jsonb;
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_request_id is null then
    raise exception 'ORDER_FAILED';
  end if;

  select id into existing_id
  from public.orders
  where user_id = uid and request_id = p_request_id;
  if existing_id is not null then
    return jsonb_build_object('id', existing_id, 'replayed', true);
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if jsonb_typeof(p_address) is distinct from 'object' then
    raise exception 'INVALID_ADDRESS';
  end if;
  if jsonb_typeof(p_customer) is distinct from 'object' then
    raise exception 'INVALID_CUSTOMER';
  end if;

  if coalesce(trim(p_address ->> 'street'), '') = ''
     or coalesce(trim(p_address ->> 'city'), '') = ''
     or coalesce(trim(p_address ->> 'postal'), '') = ''
     or coalesce(trim(p_address ->> 'country'), '') !~ '^[A-Za-z]{2}$' then
    raise exception 'INVALID_ADDRESS';
  end if;

  if coalesce(trim(p_customer ->> 'name'), '') = ''
     or coalesce(trim(p_customer ->> 'email'), '') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
     or length(coalesce(trim(p_customer ->> 'phone'), '')) < 7 then
    raise exception 'INVALID_CUSTOMER';
  end if;

  if p_payment_method is null or p_payment_method not in ('cod', 'card', 'transfer') then
    raise exception 'INVALID_PAYMENT';
  end if;

  select * into method
  from public.shipping_methods
  where id = p_delivery_method and active;
  if method.id is null then
    raise exception 'INVALID_DELIVERY';
  end if;

  if p_coupon is not null and trim(p_coupon) <> '' then
    select * into coupon
    from public.coupons
    where code = upper(trim(p_coupon)) and active;
    if coupon.code is null then
      raise exception 'INVALID_COUPON';
    end if;
  end if;

  -- Lock products and verify availability before writing anything.
  for line in
    select grouped.product_id, sum(grouped.quantity)::int as quantity
    from (
      select entry ->> 'product_id' as product_id,
             least(99, greatest(1, coalesce((entry ->> 'quantity')::int, 1))) as quantity
      from jsonb_array_elements(p_items) entry
      group by 1
    ) grouped
    group by grouped.product_id
  loop
    select * into prod
    from public.products
    where id = line.product_id and active
    for update;

    if prod.id is null then
      raise exception 'PRODUCT_UNAVAILABLE';
    end if;
    if prod.stock_quantity < line.quantity then
      raise exception 'OUT_OF_STOCK:%', prod.name;
    end if;

    subtotal := subtotal + (prod.price * line.quantity);
  end loop;

  subtotal := round(subtotal, 2);

  if coalesce(coupon.type, '') = 'shipping' then
    shipping := 0;
  elsif method.free_threshold is not null and subtotal >= method.free_threshold then
    shipping := 0;
  else
    shipping := method.fee;
  end if;

  if coalesce(coupon.type, '') = 'percent' then
    discount := round(subtotal * coupon.value / 100, 2);
  end if;

  shipping := round(shipping, 2);
  total := round(subtotal - discount + shipping, 2);

  eta := to_char(public.add_business_days(current_date, method.min_days), 'Mon DD')
    || ' – ' || to_char(public.add_business_days(current_date, method.max_days), 'Mon DD');

  address_json := jsonb_build_object(
    'street', left(trim(p_address ->> 'street'), 160),
    'apt', left(coalesce(trim(p_address ->> 'apt'), ''), 80),
    'city', left(trim(p_address ->> 'city'), 80),
    'state', left(coalesce(trim(p_address ->> 'state'), ''), 80),
    'postal', left(trim(p_address ->> 'postal'), 24),
    'country', upper(trim(p_address ->> 'country'))
  );

  customer_json := jsonb_build_object(
    'name', left(trim(p_customer ->> 'name'), 120),
    'email', left(trim(p_customer ->> 'email'), 200),
    'phone', left(trim(p_customer ->> 'phone'), 40)
  );

  new_id := 'GS-' || to_char(now(), 'YYMMDD') || '-'
    || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    id, user_id, request_id, customer, shipping_address,
    subtotal, discount, shipping_fee, total_amount, coupon_code,
    payment_method, delivery_method, delivery_label, eta_label, order_status
  )
  values (
    new_id, uid, p_request_id, customer_json, address_json,
    subtotal, discount, shipping, total, nullif(trim(p_coupon), ''),
    p_payment_method, method.id, method.label, eta, 'processing'
  )
  on conflict (user_id, request_id) do nothing
  returning id into new_id;

  if new_id is null then
    select id into existing_id
    from public.orders
    where user_id = uid and request_id = p_request_id;
    return jsonb_build_object('id', existing_id, 'replayed', true);
  end if;

  for line in
    select grouped.product_id, sum(grouped.quantity)::int as quantity
    from (
      select entry ->> 'product_id' as product_id,
             least(99, greatest(1, coalesce((entry ->> 'quantity')::int, 1))) as quantity
      from jsonb_array_elements(p_items) entry
      group by 1
    ) grouped
    group by grouped.product_id
  loop
    select * into prod from public.products where id = line.product_id;

    insert into public.order_items (
      order_id, product_id, product_name, image_url, size, quantity, unit_price, line_total
    )
    values (
      new_id, prod.id, prod.name, coalesce(prod.images[1], ''), prod.size,
      line.quantity, prod.price, round(prod.price * line.quantity, 2)
    );

    update public.products
       set stock_quantity = stock_quantity - line.quantity
     where id = prod.id;
  end loop;

  delete from public.cart_items where user_id = uid;

  return jsonb_build_object(
    'id', new_id,
    'subtotal', subtotal,
    'discount', discount,
    'shipping', shipping,
    'total', total,
    'created_at', now()
  );
exception
  when invalid_text_representation or numeric_value_out_of_range then
    raise exception 'INVALID_ITEM';
end;
$$;

-- --------------------------------------------------------------------------
-- 6. Row Level Security
-- --------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.shipping_methods enable row level security;
alter table public.coupons enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- Profiles: a customer sees and edits only their own record; admins see all.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Products: public reads active rows, admins manage everything.
drop policy if exists products_select on public.products;
create policy products_select on public.products
  for select to anon, authenticated
  using (active or public.is_admin());

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert on public.products
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists products_admin_update on public.products;
create policy products_admin_update on public.products
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete on public.products
  for delete to authenticated
  using (public.is_admin());

-- Shipping and coupons: read-only for shoppers, admin-managed.
drop policy if exists shipping_select on public.shipping_methods;
create policy shipping_select on public.shipping_methods
  for select to anon, authenticated
  using (active or public.is_admin());

drop policy if exists shipping_admin_all on public.shipping_methods;
create policy shipping_admin_all on public.shipping_methods
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists coupons_select on public.coupons;
create policy coupons_select on public.coupons
  for select to anon, authenticated
  using (active or public.is_admin());

drop policy if exists coupons_admin_all on public.coupons;
create policy coupons_admin_all on public.coupons
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Cart: strictly per user.
drop policy if exists cart_own on public.cart_items;
create policy cart_own on public.cart_items
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Wishlist: strictly per user.
drop policy if exists wishlist_own on public.wishlist;
create policy wishlist_own on public.wishlist
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Orders: customers read their own; admins read all and may update status.
-- There is deliberately no client INSERT policy: place_order is the only path.
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists order_items_select on public.order_items;
create policy order_items_select on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- Reviews are public to read; writes only through submit_review().
drop policy if exists reviews_select on public.reviews;
create policy reviews_select on public.reviews
  for select to anon, authenticated
  using (true);

-- --------------------------------------------------------------------------
-- 7. Grants
-- --------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.products, public.shipping_methods, public.coupons, public.reviews
  to anon, authenticated;
grant select on public.profiles, public.orders, public.order_items
  to authenticated;
grant select, insert, update, delete on public.cart_items, public.wishlist
  to authenticated;
grant insert, update, delete on public.products, public.shipping_methods, public.coupons
  to authenticated;
grant update on public.orders to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.update_my_profile(text, text) to authenticated;
grant execute on function public.replace_my_cart(jsonb) to authenticated;
grant execute on function public.replace_my_wishlist(text[]) to authenticated;
grant execute on function public.submit_review(text, integer, text) to authenticated;
grant execute on function public.place_order(text, jsonb, text, text, text, jsonb, jsonb) to authenticated;

revoke execute on function public.update_my_profile(text, text) from anon, public;
revoke execute on function public.replace_my_cart(jsonb) from anon, public;
revoke execute on function public.replace_my_wishlist(text[]) from anon, public;
revoke execute on function public.submit_review(text, integer, text) from anon, public;
revoke execute on function public.place_order(text, jsonb, text, text, text, jsonb, jsonb) from anon, public;

-- --------------------------------------------------------------------------
-- 8. Storage bucket for product images
-- --------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists product_images_admin_write on storage.objects;
create policy product_images_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());
