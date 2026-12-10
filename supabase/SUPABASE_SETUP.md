# GlowSkin — Supabase Setup Guide

GlowSkin is now a full-stack storefront: the same HTML/CSS/vanilla-JS frontend,
backed by Supabase Auth, Postgres, Row Level Security and transactional RPCs.
With no configuration the site still runs entirely in local demo mode.

---

## 1. What runs where

| Layer | Responsibility |
| --- | --- |
| Browser (`Assets/js/*`) | UI, guest cart, auth forms, display totals. Holds only the **public anon key**. |
| Supabase Auth | Passwords, sessions, email confirmation, password recovery. Postgres hashes passwords; this project never stores them. |
| Postgres + RLS | All data access rules. Customers can only read/write their own rows. |
| `SECURITY DEFINER` RPCs | Privileged operations: cart/wishlist sync, profile update, review submit, and **`place_order`** which recomputes prices, discounts, shipping, stock and totals inside one transaction. |

The browser never sends a trusted price. Checkout submits only product IDs,
quantities, payment/delivery choices, coupon code, address and contact details.
`place_order` resolves everything else from the database.

---

## 2. Files

```
supabase/
  01_schema.sql   tables, constraints, indexes, triggers, RLS, RPCs, storage, grants
  02_seed.sql     the 31 demo products, shipping methods and coupons
Assets/js/
  config.js       the only file you edit to connect a project
  backend.js      Supabase client bridge (no privileged keys)
  boot.js         hydrates catalogue/commerce before the storefront starts
  sync.js         guest → account cart/wishlist migration and sync
  account.js  admin.js  checkout.js  order-success.js  orders.js
```

Run the SQL files **in order** in the Supabase SQL editor: `01_schema.sql`
first, then `02_seed.sql`.

---

## 3. Environment / configuration

There is no build step and no server environment file. The site is static, so
the only configuration is `Assets/js/config.js`:

```js
window.GLOW_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-PUBLIC-ANON-OR-PUBLISHABLE-KEY",
  productBucket: "product-images"
};
```

Where to find the values: Supabase Dashboard → **Project Settings → API**.
Use the **anon / publishable** key only.

Rules:

- **Never** put the `service_role` key, database password or JWT secret in any
  frontend file. The anon key is designed to be public; RLS is what protects
  the data.
- Leaving both strings empty (the default) starts local demo mode. All earlier
  functionality keeps working with bundled products and localStorage.
- `supabaseUrl` must be the bare project URL (`https://xxxx.supabase.co`,
  no trailing slash/path).

Serve the site over HTTP for auth to work reliably, e.g. `npx serve .` or the
VS Code Live Server, then open `http://localhost:5500/`.

---

## 4. Database schema

| Table | Key columns | Relationships / rules |
| --- | --- | --- |
| `profiles` | `id`, `full_name`, `email`, `phone`, `is_admin`, `created_at` | `id` → `auth.users(id)`, created automatically by trigger on sign-up. |
| `products` | `id` (text slug), `name`, `description`, `short_description`, `category`, `price`, `original_price`, `images text[]`, `ingredients text[]`, `benefits text[]`, `skin_type`, `concern`, `size`, `how_to`, `rating`, `review_count`, `stock_quantity`, `bestseller`, `is_new`, `active`, `created_at` | Public reads only `active` rows. |
| `shipping_methods` | `id`, `label`, `fee`, `min_days`, `max_days`, `free_threshold`, `blurb`, `active` | Used by both the UI quote and `place_order`. |
| `coupons` | `code`, `type` (`percent`/`shipping`), `value`, `label`, `active` | Validated again server-side. |
| `cart_items` | `user_id`, `product_id`, `quantity`, `updated_at` | PK `(user_id, product_id)` prevents duplicates. |
| `wishlist` | `user_id`, `product_id`, `created_at` | PK `(user_id, product_id)`. |
| `orders` | `id`, `user_id`, `request_id`, `customer jsonb`, `shipping_address jsonb`, `subtotal`, `discount`, `shipping_fee`, `total_amount`, `coupon_code`, `payment_method`, `delivery_method`, `delivery_label`, `eta_label`, `order_status`, `created_at` | `user_id` → `auth.users`; `unique (user_id, request_id)` makes retries idempotent. |
| `order_items` | `id`, `order_id`, `product_id`, `product_name`, `image_url`, `size`, `quantity`, `unit_price`, `line_total` | `order_id` → `orders` cascade; `product_id` → `products` `on delete set null`. Name/image/size are snapshotted so history survives catalogue edits. |
| `reviews` | `id`, `user_id`, `product_id`, `author_name`, `rating`, `comment`, `created_at` | One review per user per product; trigger recalculates `products.rating` / `review_count`. |

Order statuses: `processing`, `confirmed`, `shipped`, `delivered`, `cancelled`.
Order IDs look like `GS-261210-9F3A1C`.

### RPCs

| Function | Purpose |
| --- | --- |
| `place_order(...)` | Validates session, items, address, coupon and delivery; locks product rows; checks stock; recomputes subtotal/discount/shipping/total; inserts order + items; decrements stock; clears the user's cart; returns the order ID. Idempotent per `request_id`. |
| `replace_my_cart(jsonb)` / `replace_my_wishlist(text[])` | Atomic sync of the signed-in user's saved items. |
| `update_my_profile(text, text)` | Updates only `full_name` and `phone` for the caller. |
| `submit_review(text, int, text)` | Upserts the caller's review; recalculates product rating. |
| `is_admin()` | Used by RLS policies; returns true only for `profiles.is_admin`. |

All business functions are `SECURITY DEFINER` with `search_path` pinned, and
`EXECUTE` is revoked from `anon` / `public`.

---

## 5. Row Level Security summary

- `profiles`: select own row or admin; update own row only. Admin promotion is
  done in SQL (see below), never from the browser.
- `products`, `shipping_methods`, `coupons`: public read of active rows; writes
  require `is_admin()`.
- `cart_items`, `wishlist`: every operation is restricted to `user_id = auth.uid()`.
- `orders`: customers see only their own; admins see and update all. **No client
  INSERT policy exists** — `place_order` is the only way to create an order.
- `order_items`: visible when the parent order belongs to the caller or caller
  is admin.
- `reviews`: public read; writes only through `submit_review`.
- Storage: `product-images` bucket is public-read; upload/update/delete require
  admin.

Hiding the admin link or buttons in the UI is presentation only. Permissions are
enforced by the policies above even if someone calls the API directly.

---

## 6. Enable authentication

1. Dashboard → **Authentication → Providers → Email**: keep Email enabled.
2. **Authentication → URL Configuration**
   - Site URL: `http://localhost:5500` (or your production origin).
   - Redirect URLs: add
     - `http://localhost:5500/account.html`
     - `https://your-domain.example/account.html`
   The password-recovery flow returns to `account.html?mode=recovery`; the same
   entry covers it.
3. Email confirmation: for quick local testing you can turn **Confirm email**
   off. If it stays on, users must click the confirmation link before signing
   in (the UI shows a clear message for that case).
4. Optional: customize the recovery/confirmation email templates in the
   dashboard. The frontend does not depend on their wording.

Passwords are handled entirely by Supabase Auth. This project does not store,
hash or transmit passwords anywhere else, and no card details are collected.

---

## 7. Make yourself an admin

After registering your own account, run in the SQL editor:

```sql
update public.profiles p
   set is_admin = true
  from auth.users u
 where u.id = p.id
   and u.email = 'you@example.com';
```

Sign out and back in (or reload) and `admin.html` becomes available; the
account page also shows an Admin shortcut. To revoke:

```sql
update public.profiles set is_admin = false where id = '<uuid>';
```

---

## 8. Product images

`01_schema.sql` creates the public `product-images` bucket. The admin product
editor can upload JPG/PNG/WebP up to 5 MB; the returned public URL is appended
to the image list. Seed products reference the existing local `Assets/img`
paths, so nothing breaks if you never upload anything.

---

## 9. Local data migration and fallback

No existing localStorage data is deleted.

- Demo keys (`glowskin.bag.v1`, `glowskin.wish.v1`, `glowskin.orders.v1`,
  `glowskin.promo.v1`, `glowskin.checkout.v1`, recently viewed) keep working.
- Signed out, the storefront still uses those keys exactly as before.
- On sign-in, the guest bag/wishlist are merged into the database (union of
  wishlist IDs, max quantity per product), then the guest snapshots are
  cleared so the account is the source of truth.
- On sign-out, the last account bag/wishlist is written back to the guest keys,
  so the browser stays usable without an account.
- Demo orders in `glowskin.orders.v1` remain visible in order history; backend
  orders are merged on top when signed in.
- If the database is unreachable, boot logs a warning and serves the bundled
  catalogue and demo rules — the storefront never hard-fails.

The seeded 31 products mirror the bundled demo catalogue (`02_seed.sql` uses
`on conflict do nothing`, so re-running it will not overwrite admin edits).
Shipping methods and coupons are upserted to the canonical values.

---

## 10. Manual test checklist (live project)

1. **Products** load from the DB (edit a price in the dashboard, reload, see it).
2. **Register** a new account → profile row created, confirmation flow works.
3. **Login / logout**; reload mid-session → session persists.
4. **Forgot password** → email arrives → recovery link opens the reset form →
   new password works.
5. **Guest bag** → add items → sign in → bag merges with no duplicates.
6. **Sign out** → guest bag is restored; **sign back in** → DB bag returns.
7. **Wishlist** behaves the same way.
8. **Checkout while signed out** → blocked with the sign-in notice.
9. **Checkout signed in** → order created, confirmation shows the DB order,
   order history lists it.
10. **Stock** decrements by the ordered quantity in `products`.
11. **Retry/back button** on checkout does not create a duplicate order
    (`unique(user_id, request_id)`).
12. **Totals**: change a product price in the browser console — the stored
    order still uses the database price.
13. **Admin**: non-admins get the "no access" state; after promotion the
    dashboard lists products/orders/customers; product create/edit/archive and
    order status updates persist.
14. **RLS spot-check**: signed in as customer A, attempt
    `select * from orders` with the anon key from another account → only own
    orders. Attempt a direct `insert into orders` → denied.
15. **Shipping/coupons**: code unknown → rejected server-side; `FREESHIP` and
    the free-shipping threshold both zero the shipping fee.

Automated QA in this workspace covers the unconfigured demo path (the same 98
storefront checks); a live Supabase project is required for steps 1–15.

---

## 11. Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| "The store database is not ready yet" | `01_schema.sql` was not run, or the client cache is stale. Re-run it, then reload. |
| Registration works but no profile row | The `on_auth_user_created` trigger was not created; run the trigger section of the schema. |
| Admin page shows "no access" | `profiles.is_admin` is false, or you have not re-signed in after promotion. |
| Recovery link lands on login | Add `account.html` to Supabase Redirect URLs. |
| Products still show demo data | `config.js` values are empty/placeholder, or `02_seed.sql` was not run (boot falls back by design). |
| Order fails with stock error | Another order consumed the stock; the message names the product. |
| Image upload denied | Bucket/policies missing, or the signed-in user is not an admin. |

---

## 12. Scope note

Payments are simulated selections (`cod`, `card`, `transfer`) recorded on the
order for demo purposes. No gateway is integrated, no card data is collected,
and nothing is charged. Payment integration is intentionally left for the next
phase.
