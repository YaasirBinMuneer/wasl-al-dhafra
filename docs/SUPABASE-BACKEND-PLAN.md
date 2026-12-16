# Wasl Al Dhafra: Supabase backend plan

Audience: a GPT (or developer) building the backend while the front end is being fixed. Read this entire file first. The front-end contracts in `src/services/contracts/*.ts` are the source of truth for shapes and error codes. The mock adapters in `src/services/mock/*.ts` are the executable specification: when this plan and the mock disagree on behaviour, the mock wins unless this file says otherwise.

---

## 1. Goals and non-goals

Goals
- Replace the mock adapters with a real Supabase backend (PostgreSQL + Auth + Storage) without changing any page or contract.
- Enforce every rule that matters (ownership, roles, stock, order transitions, stamps, consent) in the database, not in the browser.
- Keep customer and farmer dashboards fast: views, indexes and a small number of round trips.

Non-goals (for now)
- No payments. Orders are requests that a farmer confirms, dispatches and marks delivered.
- No email/SMS/push delivery. Notifications are stored rows; delivery can be added later with Edge Functions.
- No batch-level QR traceability yet. The schema reserves `batch_id`.
- No admin screens yet beyond what the front end already contracts (farmer approval, product oversight, events, announcements). See section 12.

---

## 2. Roles and authentication

- Use Supabase Auth (email + password, or magic link). Never store passwords in tables or in this repo. Demo accounts are created with the service role in a seed script, not in the browser.
- One `profiles` row per auth user, created by a trigger on `auth.users` insert. Columns: `id` (= auth.users.id), `role` (`admin` | `farmer` | `customer`), `account_status` (`active` | `pending` | `suspended`), `name_en`, `name_ar`, `phone` (optional), `language`, `created_at`.
- Store the role in `auth.users.raw_app_meta_data` (set only by the service role / admin functions, never by the user) and mirror it into `profiles`. RLS policies may read `profiles.role` through a `security definer` helper such as `current_role()`; do not trust `raw_user_meta_data`, which users can edit.
- `account_status <> 'active'` must block all role functions. The front end shows a pending/suspended screen, but the database is the real gate.
- Admin approval: farmers register, get `pending`, an admin sets `active` (and creates the `farms` row or the farm is created during registration in `pending` state).

Helper functions to create (all `security definer`, `set search_path = public`):
- `app_role()` returns the caller's role (null if not signed in).
- `app_is_active()` returns true when the caller's profile is active.
- `app_farm_id()` returns the farm owned by the caller (farmers only).

---

## 3. Database conventions

- Schema `public`. Timestamps `timestamptz` default `now()`. Primary keys `uuid` (`gen_random_uuid()`). The front end uses string ids such as `p-1` in mock data. Real ids are UUIDs; the mapping is handled by the adapter (ids are opaque strings to the UI).
- Bilingual text: two nullable columns, `name_en` and `name_ar`, with a check that at least one is not blank. Do not use jsonb for user content (hard to index and search). Use `text` with `trim()` applied on write.
- Money: `numeric(10,2)`, AED. Never float.
- Quantities: `numeric(10,2)`, `> 0`, and a check that enforces the unit rule (countable units whole, weight/volume in halves). The front end's `lib/quantity.ts` is a hint; the database check is authoritative.
- Enums (Postgres `enum` types or check constraints):
  - `product_category`: dates, vegetables, fruits, dairy, honey, herbs, other
  - `product_unit`: kg, box, piece, bunch, liter, jar
  - `order_status`: pending, confirmed, ready, dispatched, completed, rejected, cancelled
    - `completed` is shown to users as **Delivered** (green). Keep the internal value `completed` to match the front end and the existing stamp rule.
  - `stamp_type`: qr_scan, farm_follow, order_request, purchase_completed, event_attended, experience_joined, location_visit
  - `registration_status`: requested, confirmed, declined, cancelled
  - `event_kind`: event, experience; `event_category`: festival, market, workshop, tour, tasting
- Season: `season_months smallint[]` with values 1–12. Empty array = year-round.
- Every mutating RPC writes `updated_at`.

---

## 4. Tables

Farm and catalogue
- `farms`: id, owner_id (unique, references profiles), slug (unique), name_en/ar, story_en/ar, location_en/ar, phone, email, categories `product_category[]`, season_months, photos `text[]` (storage paths), status (`pending` | `approved` | `suspended`), created_at, updated_at.
- `farm_updates`: id, farm_id, title_en/ar, body_en/ar, created_at. Index (farm_id, created_at desc).
- `products`: id, farm_id, name_en/ar, description_en/ar, variety_en/ar, category, unit, price, quantity numeric(10,2) >= 0, low_stock_threshold, is_available bool, season_months, image_path, archived bool, created_at, updated_at. Indexes: (farm_id, archived), (category) where not archived.
- `qr_tokens`: id, product_id, token text unique (128-bit random, base64url, generated server-side with `gen_random_bytes(16)`), status (`active` | `revoked`), batch_id nullable (reserved), created_at, revoked_at. Partial unique index: one active token per product is NOT required (regenerate keeps old tokens working). Index on token.
- `inventory_movements`: id, product_id, delta, quantity_after, reason (`initial`, `restock`, `sale`, `adjustment`, `spoilage`), note, order_id nullable, created_at. Index (product_id, created_at desc). Movements are append-only: no update/delete policy.

Orders
- `orders`: id, farm_id, customer_id (profiles), status `order_status`, note, rejection_reason, customer_name_en/ar (snapshot), customer_phone (nullable; only set when consent given), shared_contact bool, total numeric(10,2), created_at, updated_at. Indexes: (farm_id, status, created_at desc), (customer_id, created_at desc).
- `order_items`: id, order_id, product_id (nullable after product deletion, but products are archived, not deleted), name_en/ar snapshot, unit snapshot, unit_price snapshot, quantity. Unique (order_id, product_id).
- `order_status_events`: id, order_id, status, actor (`customer` | `farmer` | `system`), reason, created_at. Index (order_id, created_at). This is the history timeline and the source of the "by customer" flag.
- Constraint: one open order per customer per farm is NOT required, but the create function must reject empty orders and mixed farms.

Customers
- `follows`: customer_id, farm_id, followed_at, notify bool default true. Primary key (customer_id, farm_id). Index (farm_id).
- `product_views`: customer_id, product_id, viewed_at. Keep the last 20 per customer (trim in the function). Index (customer_id, viewed_at desc).

Notifications
- `notifications`: id, customer_id, type (`farm_update` | `order_status`), farm_id, farm_update_id nullable, order_id nullable, status nullable (order_status), title_en/ar nullable, read bool default false, created_at. Index (customer_id, read, created_at desc).
- Created by triggers only (see section 7). The customer may mark their own rows read; nobody deletes.

Passport
- `stamps`: id, customer_id, type `stamp_type`, dedupe_key text, farm_id, product_id, event_id, created_at, seen bool default false. **Unique (customer_id, type, dedupe_key)**. This makes awarding idempotent at database level, which is the main protection against duplicate stamps. Dedupe keys: farm_follow = farm id; qr_scan = product id; order_request and purchase_completed = order id; event_attended and experience_joined = event id.
- `attendance_codes`: id, event_id, code_hash (store a hash, not the plain code, using `digest`/bcrypt-like via pgcrypto), expires_at, max_uses, uses. Plain codes are given to organisers only.

Events and announcements
- `events`: id, kind, category, title_en/ar, summary_en/ar, description_en/ar, location_en/ar, farm_id nullable, starts_at, ends_at, fee numeric(10,2) default 0 (informational only, Wasl takes no payment), capacity int nullable, featured bool, published bool, image_path, created_at, updated_at. Index (published, starts_at).
- `event_saves`: customer_id, event_id, created_at; primary key (customer_id, event_id).
- `event_registrations`: id, customer_id, event_id, status `registration_status`, guests smallint 1–6, note, created_at, updated_at. Unique (customer_id, event_id) where status in (requested, confirmed). Use a partial unique index.
- `announcements`: id, title_en/ar, body_en/ar, published bool, created_at.

Platform
- `audit_log`: id, actor_id, action, subject_table, subject_id, details jsonb, created_at. Written by admin functions. Append-only.

---

## 5. Views (create only what the front end needs, then measure)

Create these as regular views first, then add indexes. Convert to materialized only if `EXPLAIN ANALYZE` shows a real cost.
- `v_public_farms`: approved farms with `product_count` (non-archived products). Excludes phone, email, owner_id.
- `v_public_products`: non-archived products of approved farms, with `availability` computed (`out` when not available or quantity <= 0, `low` when quantity <= threshold, else `available`). **Never expose quantity.** Includes farm ref (id, slug, names, location).
- `v_farm_overview_stats` (for a farmer's Overview): counts by status and totals. Filtered by `security_invoker = true` so RLS applies.
- `v_customer_order_list`: orders with items and status history for the owner.
- `v_farmer_order_list`: orders with items, customer name, phone (only when `shared_contact`), history.
- `v_customer_summary` (farmer Customers page): per customer for one farm: order count (live), completed count, spend (completed only), last order, top products.
- `v_sales_by_month` and `v_inventory_by_week` (farmer Analytics): aggregated by farm. Index `orders (farm_id, created_at)` and `inventory_movements (product_id, created_at)` first.

Security: set `with (security_invoker = true)` on every view that reads private tables, so RLS of the caller applies. The public views read only approved, non-archived data and are granted to `anon` and `authenticated`.

---

## 6. Row Level Security (summary)

Enable RLS on every table. Default deny.

| Table | Anonymous | Customer (own) | Farmer (own farm) | Admin |
|---|---|---|---|---|
| profiles | none | read/update own name, phone, language | read own | read all; update status/role via function only |
| farms | read approved (via view) | read approved via view | read/update own | read all |
| farm_updates | read via public view | read via view | insert/delete own farm | read all |
| products | via v_public_products only | via view | CRUD own farm | read all |
| qr_tokens | resolve via function only | none direct | read/create/revoke own products | read all |
| inventory_movements | none | none | read own farm; insert only via functions | read all |
| orders / order_items / order_status_events | none | read own | read own farm | read all |
| follows | none | CRUD own | none | read counts |
| product_views | none | insert/read own (via function) | none | none |
| notifications | none | read own, mark read | none | none |
| stamps | none | read own | none | read all |
| attendance_codes | none | none | none | CRUD |
| events | read published | read published + own saves/registrations | read published | CRUD |
| event_saves / registrations | none | CRUD own | read registrations for own-farm events (optional) | read all |
| announcements | read published | read published | read published | CRUD |
| audit_log | none | none | none | read |

Rules
- Writes that change stock, status, stamps or consent go through `security definer` functions with explicit checks. Do not grant direct INSERT/UPDATE on `orders`, `inventory_movements`, `stamps`, `notifications` to any app role.
- Phone numbers: stored on the order only when `share` is true. Farmers can read `customer_phone` only through `v_farmer_order_list`. Customers see their own profile phone only.
- Write a test for every policy with two customers, one farmer and one admin (section 11).

---

## 7. Functions (RPC) and triggers: the business logic

Call these from the front end with `supabase.rpc(name, args)`. Each returns the shape of the matching contract. Each raises an exception whose message is one of the codes listed; the adapter maps it to `ServiceError(code)`.

Customer functions
- `create_order(p_lines jsonb, p_note text, p_share boolean, p_phone text) returns order`
  - Lock the product rows `FOR UPDATE`. Errors: `empty_order`, `invalid_quantity`, `single_farm`, `product_unavailable`, `insufficient_stock`, `invalid_phone` (validate E.164-ish, UAE allowed), `not_customer`.
  - Snapshot name, unit, price. Compute total. Insert order with status `pending`, insert `order_status_events` (actor customer), award `order_request` stamp (dedupe = order id).
  - **Does not reserve stock**. Stock is reserved on confirmation (matches the mock). Decide once and document; the mock reserves on confirm.
- `cancel_order(p_order_id uuid) returns order`: only the owner, only while `pending`. Error `not_cancellable`. Event actor `customer`.
- `reorder(p_order_id uuid, p_share boolean, p_phone text, p_note text) returns {order, skipped}`: re-requests at today's prices; skips unavailable items and returns them with reason `unavailable` or `insufficient_stock`. Returns `order = null` if nothing remains.
- `set_follow(p_farm_id uuid, p_follow boolean)`: idempotent. On follow, award `farm_follow` stamp (dedupe = farm id). On unfollow, delete the follow row, keep stamps.
- `set_notify(p_farm_id uuid, p_notify boolean)`.
- `record_product_view(p_product_id uuid)`: insert, then delete older rows beyond 20. Silently ignore for non-customers.
- `update_my_profile(...)`: validate name (`name_required`) and phone (`invalid_phone`).
- `mark_notifications_read()`.
- `redeem_attendance_code(p_code text) returns stamp`: find active code by hash, check expiry and uses, then award `event_attended` or `experience_joined` by the event kind, dedupe = event id. Errors `invalid_code`, `already_collected`.

Farmer functions
- `set_order_status(p_order_id uuid, p_status order_status, p_reason text) returns order`
  - Only the farm owner (`farmer` role, active).
  - Enforce transitions (table below). Error `invalid_transition`.
  - `confirmed`: lock products, check stock, decrement, insert `inventory_movements` (reason `sale`, order_id). Error `insufficient_stock`.
  - `cancelled` from `confirmed`/`ready`/`dispatched`: restore stock with reason `adjustment` and note "Order <id>".
  - `completed` (Delivered): award `purchase_completed` stamp (dedupe = order id). This is the only place a purchase stamp is created.
  - `rejected`: store `rejection_reason` (trimmed, max 300).
  - Always insert `order_status_events` with actor `farmer` and create a `notifications` row for the customer (type `order_status`).
- `upsert_my_product(...)`, `set_product_archived(...)`, `set_product_availability(...)`: check ownership; validate price >= 0, quantity >= 0, threshold >= 0.
- `adjust_stock(p_product_id, p_delta numeric, p_reason, p_note)`: row lock; reject results below zero (`negative_stock`); append movement.
- `regenerate_qr(p_product_id)`: new token row. Never delete old ones.
- `set_qr_status(p_token_id, p_status)`.
- `upsert_my_farm(...)`, `create_farm_update(...)`, `delete_farm_update(...)`: update farm only for owner; farm update insert triggers notifications for customers following the farm **with notify = true** (see section 8 for the exact rule).

Public functions
- `resolve_token(p_token text)`: returns `{status:'active', product, farm}` or `{status:'revoked'}` / `{status:'unknown'}`. Security definer, read only public columns. Rate limit at the edge (Supabase edge/PostgREST gateway or an Edge Function) since tokens are printed and guessable only by brute force (128 bits makes this infeasible, rate limiting is still good hygiene).
- Public reads use views, not functions.

Admin functions (Stage 4, planned now so RLS and naming stay consistent)
- `approve_farmer(p_profile_id uuid)`, `set_account_status(...)`, `upsert_event(...)`, `set_event_published(...)`, `upsert_announcement(...)`, `remove_product_listing(...)` (archives and logs to audit_log).

Triggers
- `on auth.users insert`: create profile.
- `on products update`: when `quantity` changes outside functions, reject (optional hardening: revoke direct update of `quantity` and only allow `adjust_stock`/order functions).
- `updated_at` touch triggers.

---

## 8. Business rules to implement exactly

Order status transitions (enforce in `set_order_status`):
- pending → confirmed (farmer) | rejected (farmer) | cancelled (customer, via `cancel_order` only)
- confirmed → ready | dispatched | cancelled (farmer)
- ready → dispatched | completed | cancelled (farmer)
- dispatched → completed (farmer)
- completed, rejected, cancelled are terminal.

Status labels (front end):
- pending: "Pending confirmation" (amber)
- confirmed: "Confirmed" (gold)
- ready: "Ready for collection" (gold)
- dispatched: "Dispatched" (blue, farmer sets it)
- completed: "Delivered" (green, farmer sets it)
- rejected: "Rejected" (terracotta)
- cancelled: "Cancelled" (neutral)

Stock: reserved at confirmation. Cancellation after confirmation returns it. Rejection and customer cancellation before confirmation touch no stock.

Notifications: a farmer status change creates a `notifications` row for the customer, except when the change is the customer's own cancellation. Farm updates create a row for each follower with `notify = true`. **The per-farm "Notify me" switch controls only these notification rows (the bell). It does not filter any feed, page list or home page updates.** Customer home and any "news" lists show updates from all followed farms regardless of the switch.

Stamps (only through `award`):
- qr_scan: a signed-in customer opens a valid public product code (the front end calls `record_product_view`-like scan endpoint; add `record_qr_scan(p_token)`; once per product).
- farm_follow, order_request (on create), purchase_completed (on Delivered), event_attended / experience_joined (on code redemption).
- A customer's stamps are never deleted, even after unfollow or cancel.

Consent: phone numbers travel with an order only when `share = true`. Without consent, the farm never receives the phone, even if the customer has one on their profile.

Visibility: public pages show availability ("in stock", "low", "unavailable") and never the exact quantity.

---

## 9. Indexes (initial set)

- products(farm_id, archived); products(category) where not archived
- qr_tokens(token) unique; qr_tokens(product_id, created_at desc)
- orders(farm_id, status, created_at desc); orders(customer_id, created_at desc)
- order_items(order_id); order_items(product_id)
- order_status_events(order_id, created_at)
- inventory_movements(product_id, created_at desc); inventory_movements(order_id)
- follows(farm_id)
- notifications(customer_id, read, created_at desc)
- stamps(customer_id, created_at); unique(customer_id, type, dedupe_key)
- events(published, starts_at); event_registrations partial unique (customer_id, event_id) where status in ('requested','confirmed')
- farm_updates(farm_id, created_at desc)
- product_views(customer_id, viewed_at desc)

Verify with `EXPLAIN (ANALYZE, BUFFERS)` on the farmer Overview, customer Home and public catalogue queries with ~10k rows of seed data before adding materialized views.

---

## 10. Storage

- Buckets: `farm-photos`, `product-photos`, `event-photos` (public read, write by owner or admin via policy on path prefix `<farm_id>/...`).
- Enforce file type (jpeg/png/webp) and size (e.g. 2 MB, resized client-side to 1000px as the front end already does).
- The database stores paths, not base64 data URLs. The front end builds public URLs; use Supabase image transformations for thumbnails.
- Replace the front end's `fileToResizedDataUrl` output with an upload step in the http adapter. Keep the same contract fields (`photos`, `imageUrl`) by returning URLs.

---

## 11. Tests (must pass before connecting the front end)

- Pure SQL tests (pgTAP or a plain SQL script with `DO` blocks) for each function: happy path, each error code, idempotency (call twice, expect one stamp and one follow), transitions (every forbidden pair fails).
- RLS tests: as customer A, cannot read B's orders, stamps, notifications, registrations; as farmer X, cannot update farm Y products or orders; as anonymous, cannot read orders, phones, tokens, quantities.
- Concurrency: two customers request the last 5 kg at the same time; `confirmed` cannot oversell (use `SELECT ... FOR UPDATE`).
- Consent: `customer_phone` is null on every farmer-visible row when `share = false`.
- Stamp uniqueness: racing `set_follow(true)` twice yields one stamp.
- Data parity: run the same scenario in the mock and the database and compare totals, statuses and stamp counts.

---

## 12. Mapping: front-end contract to backend (use for the http adapters)

| Contract method (service) | Backend implementation |
|---|---|
| AuthService.signIn / signOut / getCurrentUser | Supabase Auth + `profiles` read |
| FarmService.getMine / updateMine | select `farms` where owner = caller / `upsert_my_farm` |
| FarmService.listUpdates / createUpdate / deleteUpdate | `farm_updates` / `create_farm_update` / `delete_farm_update` |
| ProductService.listMine / create / update / setArchived / setAvailability | `products` select / `upsert_my_product` / `set_product_archived` / `set_product_availability` |
| QrService.listTokens / regenerate / setStatus | `qr_tokens` / `regenerate_qr` / `set_qr_status` |
| InventoryService.listMovements / adjust | `inventory_movements` / `adjust_stock` |
| OrderService.listMine / updateStatus (farmer) | `v_farmer_order_list` / `set_order_status` |
| CustomerService.listMine (farmer Customers page) | `v_customer_summary` |
| AnalyticsService.getOverview / getAnalytics | `v_farm_overview_stats`, `v_sales_by_month`, `v_inventory_by_week` |
| PublicService.listFarms / getFarmBySlug / listProducts / getProductById | `v_public_farms` / `v_public_products` |
| PublicService.resolveToken | `resolve_token` |
| FollowService.listMine / follow / unfollow / setNotify / listUpdates | `follows` + view / `set_follow` / `set_notify` / `farm_updates` of followed farms |
| CustomerOrderService.listMine / create / cancel / reorder | `v_customer_order_list` / `create_order` / `cancel_order` / `reorder` |
| CustomerProfileService.getMine / updateMine | `profiles` / `update_my_profile` |
| CustomerHomeService.getHome / recordProductView / listNotifications / markNotificationsRead | aggregated view / `record_product_view` / `notifications` / `mark_notifications_read` |
| PassportService.getPassport / markSeen / redeemAttendanceCode | `stamps` + `profiles` / update `seen` / `redeem_attendance_code` |
| EventService.list / getById / listAnnouncements / setSaved / register / cancelRegistration | `events` + `event_saves` / `event_registrations` / `announcements` |

The cart is client-side (localStorage, keyed by user id) and is not stored in the database. `create_order` is the only validation that matters, so the cart may hold stale prices and quantities; the server returns the truth.

HTTP adapter rules
- Use `@supabase/supabase-js` only inside `src/services/http/*`. Pages and hooks never import it.
- Read config from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never ship the service role key.
- Map every thrown Postgres exception message to the `ServiceError` code list in the contract comments.
- Keep `VITE_API_MODE=mock|http` as the switch in `src/services/index.ts`.

---

## 13. Delivery phases (suggested order)

1. Project setup: Supabase project, migrations folder, `profiles`, roles, RLS helpers. Seed the six demo users with fixed UUIDs so the mock ids can be mapped.
2. Catalogue: farms, products, QR tokens, views for public pages, `resolve_token`. Connect public pages first (lowest risk, read only).
3. Farmer write paths: products, stock, QR regeneration, farm profile, updates.
4. Orders: `create_order`, `cancel_order`, `set_order_status` with transitions, stock and history. Test the whole order loop.
5. Customer features: follows, notifications, home, profile, product views.
6. Passport: stamps, redemption codes, qr_scan.
7. Events and announcements (customer side), then admin functions (Stage 4).
8. Analytics views, measured with EXPLAIN, then materialized only if needed.
9. Security review: RLS tests (section 11), secrets audit, rate limits on `resolve_token`, sign-in lockout via Supabase Auth settings.

Deliver each phase as SQL migration files (`supabase/migrations/NNNN_name.sql`) plus SQL tests, and update the front-end http adapter for that phase only.

---

## 14. Decisions to confirm with the product owner

1. Stock is reserved on confirmation (current behaviour), not on request. Confirm.
2. "Completed" is shown as "Delivered". Confirm the label, and whether "Ready for collection" should be able to go straight to Delivered (currently yes).
3. Event attendance codes are issued by organisers at the event. Confirm who creates them (admin screen in Stage 4).
4. Farm contact details are visible only to customers with an order (current front end rule). Confirm.
5. Should pending farmers be able to see their own farm profile while waiting? (Current: no.)
6. Data retention for `product_views` (last 20) and notifications (suggest 90 days, then delete via a scheduled job, which is the only delete allowed).
