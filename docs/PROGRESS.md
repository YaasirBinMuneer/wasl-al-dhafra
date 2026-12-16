# Wasl Al Dhafra: progress record

Paste this file into a new chat to continue across sessions.

## Status
- Stage 1 (foundation): done and tested locally.
- Stage 2A (produce, QR codes, inventory): delivered and tested.
- Stage 2B (overview, farm profile + updates, orders, customers, analytics): delivered, awaiting local test.
- Stage 3A (public pages, discovery, QR landing): delivered, awaiting local test.
- Stage 3B (customer actions: follow, orders, events, home, settings): delivered and applied.
- Stage 3C (digital passport): delivered, awaiting local test. Stage 3 is complete after this; Stage 4 (admin) is next. Brief: docs/STAGE-3-HANDOFF.md.

## Stage 1: completed
- Vite + React 19 + TypeScript + Tailwind v4 + React Router 7 + TanStack Query + i18next.
- Design system tokens (Palette B) in `src/styles/index.css`; UI kit in `src/components/ui` (Button, LinkButton, Card, Badge, EmptyState).
- Bilingual EN/AR with real RTL: `<html lang dir>` switches, preference saved in localStorage (`wasl.lang`), English default unless the browser says Arabic. Logical Tailwind utilities (`ms-`, `start-`, `text-start`), mirrored directional icons via `rtl:`.
- Namespaces: `common`, `public`, `auth` in `src/i18n/locales/{en,ar}`. Add new namespaces in `src/i18n/index.ts`.
- Bilingual content type `LocalizedText {en?, ar?}` with graceful fallback (`lib/localized.ts`, `useLocalized`).
- Formatting (`lib/format.ts`): AED currency; Arabic mode uses Arabic-Indic digits (`ar-AE-u-nu-arab`), English uses Western digits.
- Layouts: public header/footer with mobile menu; dashboard shell with sidebar (drawer on mobile) per role; language switcher everywhere.
- Mock auth (development only): 6 demo users, no passwords, session = user id in localStorage. Dev banner switches users. Pending/suspended accounts see a status screen.
- Service layer: `services/contracts` (interfaces), `services/mock` (adapters + seed), `services/http` (placeholder, not implemented), `services/index.ts` (switch via `VITE_API_MODE`).
- Route guard `RequireRole` is UX only; the backend must enforce authorization.
- All role pages exist as clearly labelled placeholders (`PlaceholderPage`) until their stage.

## Stage 2A: completed
- Domain types and service contracts: `services/contracts/catalog.ts` (Farm, Product, QrToken, InventoryMovement + Farm/Product/Qr/Inventory services). `mine` is resolved by the backend from identity; the mock does the same via the demo session and enforces ownership.
- Mock data persists in localStorage (`wasl.mock.*`): 2 farms, 9 products with QR tokens and stock history. Clear those keys to reset.
- My produce: search/filter, add/edit with bilingual fields, categories, units, AED price, season months, photo upload (resized, stored in browser), archive/restore.
- QR codes: every product gets a random 128-bit token on creation. Dialog shows QR, public link (`/p/<token>`), copy, download PNG, print label, create new code (old codes keep working), deactivate/activate codes. `batchId` is reserved on tokens for future batch traceability.
- Inventory: stock table with low/unavailable status, adjust stock (add/remove with reason and note, never below zero), availability toggle, movement history with product filter.
- Switching demo users clears the query cache so data never leaks between farmers.

## Stage 2B: completed
- Contracts: `services/contracts/orders.ts` (Order, OrderItem snapshot, OrderStatus, Customer summary, Overview, Analytics) and farm editing/updates added to `catalog.ts`.
- Orders (farmer side): groups Pending / In progress / Completed / Closed / All; confirm, reject (with reason), mark ready, complete, cancel; details dialog with status history and contact (only if the customer consented). Allowed transitions enforced in the mock (`ALLOWED` in `mock/farmerService.ts`). Confirming reserves stock (sale movements); cancelling a confirmed order returns it. Insufficient stock blocks confirmation.
- Customers: derived from orders (order count, completed spend, last order, top products, repeat badge, history dialog).
- Overview: 6 KPI cards, sales + order charts, alerts (pending requests, low/unavailable stock), recent orders, customer activity, recent farm updates.
- Analytics: sales trend, order volume, top products, sales by product type, repeat customers, orders by status, weekly inventory movement. Charts use Recharts with RTL-aware axes and respect reduced motion.
- My farm: bilingual profile (name, location, story, phone, email, categories, season, up to 4 photos) and farm updates (publish/delete).
- `react-is` override in package.json is required so Recharts renders under React 19.
- Farmer Settings page is still a placeholder.
- Sample data: 20 orders across 2 farms, 4 customers (2 are demo logins, 2 are order-only).

## Stage 3A: completed
- Contract `services/contracts/public.ts` (`PublicService`: `listFarms`, `getFarmBySlug`, `listProducts`, `getProductById`, `resolveToken`) with purpose-built public types. No phone, email, owner id or exact stock is ever returned; products expose only a derived availability (`available | low | out`). Mock in `mock/publicService.ts`, placeholder in `http/publicService.ts`, exported as `publicService` from `services/index.ts`.
- A farm is public only while its owner's account is active (`isFarmApproved` in `mock/db.ts`). Archived products and products of unapproved farms are hidden everywhere.
- `resolveToken` returns `active` (product + farm) or `revoked | archived | unknown` with no product data. Active opens are logged to a new analytics-only `scansDb` (anonymous or signed in; capped at 500). No stamps yet (Stage 3C). `sessionUser()` was added to `mock/db.ts` for the later `requireCustomer()`.
- Public pages (in `features/public/`): `/farms` (search + category), `/farms/:slug` (story, photos, season, products, latest updates), `/products` (search, category, farm, in-stock, sort; filters live in the URL), `/products/:id`, `/about`, `/p/:token` (mobile-first QR page with share/copy link). `/customer/discover` and `/customer/products` reuse the same browsers inside `PageContainer`.
- QR page and product/farm pages show: signed-out visitors get "Sign in" buttons that return them to the same page (`state.from`); `SignInPage` now also accepts public return paths (`/p/`, `/farms`, `/products`, `/events`, `/about`) and shows a short note. Signed-in customers see disabled Follow / Request order buttons with a visible note until 3B. Farmers and admins see a "customer accounts only" note.
- New copy lives in the existing `public` namespace (plus `auth.signIn.returnNote`), EN and AR in parity. No new namespaces, no dependency changes.
- `/events` is still a placeholder (Stage 3B).

## Stage 3B: completed
- New contracts: `contracts/customer.ts` (FollowService, CustomerOrderService, CustomerProfileService, CustomerHomeService), `contracts/events.ts` (EventService), `contracts/passport.ts` (stamp types only; PassportService is Stage 3C). Each has a mock (`mock/followService|customerOrderService|profileService|homeService|eventService.ts`), an HTTP placeholder (`http/customerService.ts`, `http/eventService.ts`, all `not_implemented`) and an export in `services/index.ts`.
- `mock/db.ts`: `requireCustomer()` (active customer session or `unauthorized`); new collections `followsDb`, `profilesDb`, `viewsDb`, `stampsDb`, `eventsDb`, `announcementsDb`, `registrationsDb`, `savedEventsDb`. `sessionUser()` now applies a customer's edited name, so orders and the header use it. `mock/stamps.ts` has `awardStamp()` (idempotent per user, type, key): the only way a stamp is created. 3B uses it for `farm_follow` only (key = farm id, so unfollow and refollow never earns a second stamp).
- Follow: Follow/Following toggle on farm cards, farm page, product page and QR page; Followed farms page with per-farm "notify me" switch, latest news and a feed.
- Orders: request dialog (any products of one farm, quantities per unit, note, unticked-by-default phone consent). Inserted into the same `ordersDb` the farmer uses. The mock validates: single farm per order, live/approved/available products, unit-aware quantities (whole numbers for box/piece/bunch/jar, halves for kg/litre, max 999), stock, phone format. Name, unit and price are snapshotted. Phone is stored on the order only with consent. Stock is still reserved when the farmer confirms (unchanged 2B rule).
- My orders: Active / Completed / Closed / All, progress timeline, farm rejection reason, cancel (pending only), reorder (skips unavailable or short-stock items and lists them to the customer; new request at today's prices).
- Events: 4 events, 3 experiences, 2 announcements (seed in `mock/seed/customer.ts`); `/events`, `/events/:id`, `/customer/events` with kind and category filters, show-past, saved and my-requests views; save; register interest (events) or booking request (experiences) with guests and capacity; cancel. Fees are informational, no payment.
- Customer home: welcome, passport card (stamp count), orders summary, announcements, followed farms' news, upcoming events, recommended products, recently viewed, farms to discover. Notification bell in the customer header (derived from followed-farm updates after the follow date and farm-driven order status changes; a customer's own cancellation is not notified). Settings: name (EN/AR), phone, language, notification preferences.
- New namespaces `customer` and `events` (EN/AR parity). `public.cta.laterNote` removed; `cta.soldOut`, `cta.orderNote` added. New UI: `components/ui/Switch.tsx` (role="switch"). No dependency changes.
- Edited existing files: `AuthContext` (adds `refreshUser`), `mock/authService`, `mock/publicService` (helpers exported), `contracts/orders` (`OrderStatusEvent.by`), `DashboardLayout` (bell), `router`, `i18n/index`, `public/{actions,FarmCard,FarmProfilePage,ProductDetailPage,QrLandingPage}`.
- Decisions: "one order per farm" = an order never mixes farms. Profile phone is saved only when the customer types it in Settings, and is shared with a farm only via the per-order consent box. Language preference is stored and applied on save. Events and announcements are seeded now; admin management is Stage 4.
- Tested locally with a scripted browser run (EN), Arabic mobile spot checks, and direct service calls for authorization.

## Stage 3B: outstanding
- Passport page, stamps for QR scan, order request, completed purchase, event attendance (3C). The Home passport card links to the 3C placeholder until then.

## Stage 3C: completed
- Contract `contracts/passport.ts`: `PassportService` (`getPassport`, `markSeen`, `redeemAttendanceCode`) plus the seven stamp types. Mock in `mock/passportService.ts`, placeholder in `http/passportService.ts`, exported as `passportService`. Non-customers get `unauthorized`.
- Stamps are created only by services through `awardStamp()` in `mock/stamps.ts`, idempotent per (user, type, key) and ignored for non-customer accounts: `farm_follow` (key farm id, from 3B), `qr_scan` (key product id; in `resolveToken`, signed-in customers only, anonymous scans stay analytics), `order_request` (key order id; in `placeOrder`, so reorders count too), `purchase_completed` (key order id; only when the farmer sets status `completed`), `event_attended` / `experience_joined` (key event id; by attendance code). `location_visit` has a sample stamp but no earning path yet (needs admin or farm tooling).
- Attendance codes: kept out of storage and out of every public type (`ATTENDANCE_CODES` in `mock/seed/customer.ts`, a stand-in for admin-issued codes in Stage 4). Demo codes: ev-1 MARKET26, ev-2 DATES27, ev-3 CHEESE27, ev-4 HARVEST27, ex-1 TOUR27, ex-2 PICK27, ex-3 CAMEL27. The mock does not check the event date; the real backend should.
- `TokenResolution` (active) gains optional `newStamp`, true only when that open earned the first QR stamp for the product; the QR page shows a banner with a passport link.
- Sample data: Fatima has 9 stamps (two stamp pages), Noura 3 (guidance state). Zero stamps: clear her entries from `wasl.mock.stamps-v2`. The stamp store key was renamed from `stamps` to `stamps-v2` so existing browsers pick up the new demo stamps (the old key is simply ignored).
- Passport page (`/customer/passport`, `features/passport/`): a book with cover (Wasl identity, holder, passport number), personal details, then stamp pages of six with numbered empty slots. Seven distinct SVG stamp designs (`StampArt.tsx`). One page is open at a time; turning is a CSS 3D flip around the spine (`.book-stage`, `.leaf-away`, `.leaf-back` in `styles/index.css`), spine on the start edge, mirrored for Arabic (including arrow keys and chevrons). New stamps (earned since the book was last seen) get a "New" badge and a stamp-in reveal; they are marked seen after their pages have been shown, so the reveal does not repeat. Reduced motion (via `useReducedMotion` and a CSS media query): pages swap instantly, no reveal. Controls: Previous/Next, page dots, arrow keys, live page announcement. Customers with up to three stamps also see a "How to earn stamps" guide. "Were you at an event?" card redeems a code and jumps to the new stamp.
- New namespace `passport` (EN/AR parity); `public.qr.stampEarned` and `public.qr.viewPassport` added. No dependency changes.
- Edited existing files: `contracts/public.ts`, `mock/db.ts`, `mock/stamps.ts`, `mock/seed/customer.ts`, `mock/publicService.ts`, `mock/customerOrderService.ts`, `mock/farmerService.ts`, `services/index.ts`, `app/router.tsx`, `i18n/index.ts`, `public/QrLandingPage.tsx`, `styles/index.css`.

## Stage 3C: outstanding
- Real earning path for `location_visit`; server-side checks on attendance codes (event window); admin issuing of codes (Stage 4).

## Decisions
- Palette B (cream / golden brown / dark brown) + palm green for status only.
- Primary buttons use darker gold `#8f6120` and status colours `palm #3f6638`, `clay #9f3b2e` for AA text contrast.
- Fonts: IBM Plex Sans + IBM Plex Sans Arabic (self-hosted via @fontsource).
- Passport gets its own top-level nav item for customers.
- Orders require sign-in; customer contact visible to farmers only with consent.
- Placeholder images (local) for the prototype.

## Outstanding
- Stage 4: admin experience.
- Stage 5: docs (api-contract.md, database.md), testing, mobile and RTL pass.


## Change round 2
- Fixed sidebar and top bar, passport in the top bar, page-turn fix, cart-based ordering, dispatched/delivered statuses, events filters, following page change, configurable QR base URL. See docs/CHANGELOG-v2.md.
- Backend plan for Supabase: docs/SUPABASE-BACKEND-PLAN.md.
