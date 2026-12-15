# Wasl Al Dhafra: progress record

Paste this file into a new chat to continue across sessions.

## Status
- Stage 1 (foundation): done and tested locally.
- Stage 2A (produce, QR codes, inventory): delivered and tested.
- Stage 2B (overview, farm profile + updates, orders, customers, analytics): delivered, awaiting local test.
- Stage 3 (customer experience + public QR page + passport): next. See docs/STAGE-3-HANDOFF.md.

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

## Decisions
- Palette B (cream / golden brown / dark brown) + palm green for status only.
- Primary buttons use darker gold `#8f6120` and status colours `palm #3f6638`, `clay #9f3b2e` for AA text contrast.
- Fonts: IBM Plex Sans + IBM Plex Sans Arabic (self-hosted via @fontsource).
- Passport gets its own top-level nav item for customers.
- Orders require sign-in; customer contact visible to farmers only with consent.
- Placeholder images (local) for the prototype.

## Outstanding
- Stage 3: customer experience, public QR landing `/p/:token`, passport (brief in docs/STAGE-3-HANDOFF.md).
- Stage 4: admin experience.
- Stage 5: docs (api-contract.md, database.md), testing, mobile and RTL pass.
