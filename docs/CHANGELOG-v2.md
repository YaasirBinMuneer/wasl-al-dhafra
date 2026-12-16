# Change round 2 (after Stage 3)

## Layout
- The sidebar and top bar are fixed on every screen. Only the main area scrolls (AppRoot, DashboardLayout, PublicLayout). Scroll-to-top now targets `#main`.

## Passport
- "My passport" moved from the sidebar to the top bar (customers only).
- Page-turn animation fixed: the flip needs a perspective on the element holding the pages. Added `.book-pages` (styles/index.css) and used it in PassportBook.tsx. The turn is skipped when the operating system asks for reduced motion.

## Cart and ordering
- Customers add products to a cart (AddToCartControl on product and QR pages), then send one request from the cart (CartDialog).
- Cart button in the top bar shows how many products are waiting. The cart is per customer, stored in this browser (`wasl.carts`).
- One request can only include one farm. Adding a product from another farm asks whether to start a new cart.
- OrderRequestDialog.tsx now only holds the shared error mapping.

## Order statuses
- New status `dispatched` (blue, set by the farmer), between Ready and Delivered.
- `completed` is shown as "Delivered" (green). It is still the status that creates the purchase stamp.
- Allowed transitions: pending → confirmed/rejected; confirmed → ready/dispatched/cancelled; ready → dispatched/completed/cancelled; dispatched → completed.
- Status badges are larger for both roles (Badge `size="lg"`).

## Events
- The Segmented tabs were replaced with labelled dropdowns: Type (All / Events / Experiences) and Show (All / Saved / Requests), plus the existing category and past-events controls.

## Following
- The per-farm "Notify me" switch now controls only the bell notifications for that farm.
- The news list at the bottom of the page was removed. Updates still appear on the customer home page.

## QR codes and phones
- Printed codes use `VITE_PUBLIC_BASE_URL` when set (see .env.example). Without it, the code points at the browser's own address, which a phone cannot reach.
