# MADANG V3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor MADANG into one coherent, food-first marketplace journey while preserving and hardening the existing Supabase order and seller workflows.

**Architecture:** Keep the Next.js App Router and Supabase stack. Consolidate the duplicate demo/MVP catalogs and customer flows into shared, typed domain modules; build the marketplace and checkout in independently testable slices; keep order creation, pricing, tracking authorization, and seller status changes server-authoritative.

**Tech Stack:** Next.js 16, React 19, TypeScript 5, Supabase SSR/Auth/PostgreSQL, Zod 4, Node test runner, Playwright, axe-core.

**Spec:** `docs/superpowers/specs/2026-12-10-madang-v3-design.md`

## Global Constraints

- Preserve the existing Next.js App Router, React, TypeScript, Supabase, Zod, Node test runner, and Playwright stack; add no dependency unless a concrete requirement cannot be met with the current stack.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to client code or commit credentials.
- Calculate menu prices and order totals from server-owned catalog data; reject unknown menu and add-on IDs.
- Keep simulated payment clearly disclosed; no real payment capture or money movement.
- Keep guest tracking token high entropy; persist only its SHA-256 hash.
- Seller APIs must authenticate the seller and scope every query and mutation to that seller.
- Preserve the usability-test demo as an isolated, non-ordering experience; it must not call `/api/orders`.
- Do not merge to `main`, deploy, modify production secrets, or run destructive database operations without separate approval.
- Use Asia/Jakarta for business cut-off calculations; the agreed pilot cut-off is 07:30 WIB. The initial pilot's daily capacity is 30 portions. Pickup choices must follow the agreed pilot locations: Kelas, Gedung 1, Kantin, Auditorium. Confirm these against the latest owner-approved operating rules before wiring production behavior.
- Keep active seller/campus data truthful: one active pilot seller unless more are explicitly configured.

## Review Focus

1. **Mixed cart with different add-ons:** each line must retain its own add-ons and quantity; test that one item's extras do not leak into another line.
2. **Invalid/stale catalog input:** unknown menu IDs, duplicate add-ons, negative quantities, and manipulated client totals must be rejected or recalculated server-side.
3. **Cut-off and capacity boundary:** test 07:29:59, 07:30:00, after-cut-off in Asia/Jakarta, and concurrent attempts that would exceed 30 portions/day.
4. **Tracking-token exposure:** missing, malformed, wrong, expired/revoked token must not reveal order details; token must not be placed in URL query strings or logs.
5. **Cross-seller access and transition races:** seller A must not read or mutate seller B's order; two concurrent status changes must not skip or repeat a transition.

---

## File Map

### Existing files to modify
- `src/app/page.tsx`: route the homepage to the new marketplace composition, not the legacy usability demo.
- `src/app/mvp/page.tsx`: retire or redirect the duplicate MVP route after the shared flow is live; do not delete until parity tests pass.
- `src/app/globals.css`: add semantic tokens and responsive component styles; remove obsolete styles only after their consumers are migrated.
- `src/app/layout.tsx`: update product metadata and shared shell only.
- `src/components/UsabilityDemo.tsx`: keep isolated for research; preserve its no-order-API invariant.
- `src/components/FoodCard.tsx`, `CartDialog.tsx`, `CheckoutDialog.tsx`: migrate to shared typed cart/domain interfaces or replace with smaller focused components.
- `src/lib/catalog.js`, `src/lib/demo-catalog.js`: replace duplicated definitions with one canonical typed catalog source plus an explicit demo adapter only if research needs it.
- `src/lib/orders.ts`: centralize validation, pricing, business rules, tracking and transition helpers.
- `src/lib/supabase/server.ts`: keep privileged client server-only; tighten seller identity resolution.
- `src/app/api/orders/route.ts`, `src/app/api/orders/[orderNumber]/route.ts`: transactional order creation and token-based tracking.
- `src/app/api/seller/orders/route.ts`, `src/app/api/seller/orders/[orderNumber]/route.ts`: seller-scoped read and atomic transition.
- `supabase/migrations/`: add forward-only migration(s); do not edit already-applied migration history.
- Existing tests under `tests/`: extend unit, API, browser, and accessibility coverage.

### New focused files (create when their owning task starts)
- `src/features/catalog/types.ts`: shared `MenuItem`, `SellerSummary`, `CampusLocation`, `MenuCategory` types.
- `src/features/catalog/data.ts`: canonical server-owned catalog and active seller/campus data.
- `src/features/cart/types.ts`: `CartLine` and customization contracts.
- `src/features/cart/pricing.js`: pure client-safe display calculations; no authoritative pricing.
- `src/features/orders/rules.js`: cut-off, capacity and pickup validation pure functions, kept JavaScript/JSDoc so the existing Node test runner can import it without a new TypeScript runtime.
- `src/features/orders/service.ts`: server-side order orchestration and persistence boundary.
- `src/components/marketplace/*`: header, hero, seller card, category filter, menu card and responsive navigation.
- `src/app/explore/page.tsx`: searchable/filterable marketplace discovery.
- `src/app/kitchen/[slug]/page.tsx`: seller profile with Menu, Tentang Dapur and Ulasan sections.
- `src/app/cart/page.tsx`, `src/app/checkout/page.tsx`: dedicated cart and checkout routes.
- `src/app/orders/page.tsx`, `src/app/orders/[orderNumber]/page.tsx`: customer order list/detail and tracking.
- `src/app/profile/page.tsx`: profile/favorites/settings entry point, limited to supported account behavior.
- Tests colocated under `tests/unit`, `tests/api`, and `tests/browser` following existing project conventions.

---

### Task 1: Establish a safe baseline and one canonical catalog

**Files:**
- Create: `src/features/catalog/types.ts`
- Create: `src/features/catalog/data.ts`
- Create: `src/features/catalog/repository.ts`
- Create: forward-only migration for `sellers`, `seller_memberships`, and `menu_items`
- Modify: `src/lib/catalog.js`
- Modify: `src/lib/demo-catalog.js`
- Test: extend `tests/catalog.test.mjs`; add `tests/unit/catalog.test.mjs` only for pure `.js` helpers

**Interfaces:**
- Produces `getPublicCatalog(): Promise<{ sellers: SellerSummary[]; menuItems: MenuItem[] }>` in `src/features/catalog/repository.ts`; pure `findMenuItem` and `filterMenuItems` helpers live in `src/features/catalog/filter.js` and are imported by Node tests.
- `MenuItem` includes stable `id`, `sellerId`, `name`, `category`, `priceIdr`, `description`, `image`, `available`, and `compatibleAddOnIds`.
- `sellers` stores seller identity, slug, display name, campus/location, and active state; `seller_memberships` maps authenticated users to seller IDs and roles; `menu_items` stores the seller-owned catalog. Seed only Dapur Mba Yuna as active.
- Existing order service will consume `findMenuItem`; UI will consume typed menu data.

- [ ] **Step 1: Capture current behavior in tests.** Assert the five existing MVP menu IDs/prices and the twelve research-demo menu IDs/prices independently.
- [ ] **Step 2: Run the Node catalog tests and confirm the parity assertions fail for the missing pure helper/data mapping.** Run `npm test`; do not import TypeScript-only modules from `.mjs` tests because the current test script is plain `node --test`.
- [ ] **Step 3: Add the seller/catalog migration.** Create `sellers`, `seller_memberships`, and `menu_items` with foreign keys, unique slugs, price checks, active flags, and read policies that expose active public catalog data only. Seed Dapur Mba Yuna and the verified production menu; do not seed research-only variants as production menu items.
- [ ] **Step 4: Add canonical typed catalog data and repository.** Preserve actual production menu IDs and prices; implement `getPublicCatalog()` in TypeScript and pure filtering helpers in JavaScript/JSDoc. Keep research-demo-only catalog differences behind an explicit adapter, not a second production source of truth.
- [ ] **Step 5: Migrate catalog helpers.** Retain compatibility exports until all consumers are migrated; map legacy `seller_user_id` order ownership to the new seller record in a forward-only migration.
- [ ] **Step 6: Verify.** Run `npm test` and `npm run typecheck`; test public reads of active catalog, ensure inactive sellers are not presented as orderable, and verify seller membership isolation.
- [ ] **Step 7: Commit.** `refactor: consolidate MADANG catalog source`.

### Task 2: Build shared design tokens and marketplace shell

**Files:**
- Create: `src/components/marketplace/MarketplaceHeader.tsx`
- Create: `src/components/marketplace/MobileNavigation.tsx`
- Create: `src/components/marketplace/MarketplaceHero.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Test: `tests/browser/marketplace-shell.spec.ts`

**Interfaces:**
- Header accepts `activeCampus: CampusLocation | null`, `cartCount: number`, and `activeNav: "home" | "explore" | "orders" | "profile"`.
- Hero accepts `activeCampus` and `featuredSeller: SellerSummary | null`.
- Shared tokens are CSS custom properties; no inline hardcoded color values in new components.

- [ ] **Step 1: Add failing responsive/accessibility tests.** Verify navigation labels, skip link, active state, keyboard reachability, and minimum 44px touch targets at 360px and 390px.
- [ ] **Step 2: Run `npm run test:ui -- --grep "marketplace shell"` and confirm the new tests fail before implementation.**
- [ ] **Step 3: Add semantic tokens.** Define brand, surface, text, border, status, spacing, radius, and content-width tokens. Validate proposed palette against the approved Figma source before locking values.
- [ ] **Step 4: Implement shared header, mobile navigation, and concise hero.** Keep active seller/campus data explicit; never imply Coming Soon kitchens are orderable.
- [ ] **Step 5: Verify.** Run the focused Playwright suite at 360, 390, 768, and 1440px; run axe checks with no serious/critical violations.
- [ ] **Step 6: Commit.** `feat: add MADANG marketplace shell`.

### Task 3: Implement explore and seller profile

**Files:**
- Create: `src/app/explore/page.tsx`
- Create: `src/app/kitchen/[slug]/page.tsx`
- Create: `src/components/marketplace/SellerCard.tsx`
- Create: `src/components/marketplace/MenuCard.tsx`
- Create: `src/components/marketplace/CategoryFilters.tsx`
- Modify: `src/app/page.tsx`
- Test: `tests/browser/explore.spec.ts`, `tests/browser/kitchen-profile.spec.ts`

**Interfaces:**
- Explore consumes `getActiveSellers()` and `getActiveMenuItems()`; query/filter state is URL-addressable where practical.
- Kitchen route resolves a seller by stable slug and renders tabs/sections `Menu`, `Tentang Dapur`, and `Ulasan`.
- Seller cards expose only active sellers as orderable; Coming Soon entries are informational and non-interactive for checkout.

- [ ] **Step 1: Write failing tests.** Cover search by menu/seller, category filtering, empty results, unknown seller slug, and inactive/coming-soon seller behavior.
- [ ] **Step 2: Run focused tests and verify the expected failures.**
- [ ] **Step 3: Implement explore page and reusable cards.** Use real menu images already present in `public/menu`; retain fallback image behavior.
- [ ] **Step 4: Implement seller profile.** Menu is the default view; seller story and reviews are separate sections. Do not invent customer reviews; show an honest empty state until verified reviews exist.
- [ ] **Step 5: Set homepage to the marketplace composition.** Keep `UsabilityDemo` reachable only through its explicitly designated research route; verify it still never calls `/api/orders`.
- [ ] **Step 6: Verify.** Run focused browser tests and `npm run typecheck`.
- [ ] **Step 7: Commit.** `feat: add marketplace discovery and kitchen profiles`.

### Task 4: Unify cart and implement dedicated checkout

**Files:**
- Create: `src/features/cart/types.ts`
- Create: `src/features/cart/pricing.js`
- Create: `src/app/cart/page.tsx`
- Create: `src/app/checkout/page.tsx`
- Modify: `src/components/FoodCard.tsx` or replace with `MenuCard.tsx`
- Modify: `src/components/CartDialog.tsx` to become a lightweight cart preview or remove after parity
- Modify: `src/components/CheckoutDialog.tsx` to retire after dedicated route parity
- Test: `tests/unit/cart.test.mjs`, `tests/browser/cart-checkout.spec.ts`

**Interfaces:**
- `CartLine = { lineId: string; menuId: string; quantity: number; addOnIds: string[]; note?: string }`.
- `calculateDisplaySubtotal(lines, catalog): number` in `pricing.js` is display-only.
- Add-ons belong to an individual cart line, not one global checkout-level array.
- Checkout submits `{ customerName, whatsapp, pickupLocation, note, paymentMethod, items: [{ menuId, quantity, addons }] }` to `POST /api/orders`.

- [ ] **Step 1: Add failing cart tests.** Cover separate add-ons on two different menu lines, quantity changes, duplicate add-on prevention, removal, and subtotal recomputation.
- [ ] **Step 2: Run `npm test` and confirm failures.**
- [ ] **Step 3: Implement typed cart line state and pure display pricing.** Ensure changing one line never mutates another line's customization.
- [ ] **Step 4: Implement dedicated cart and checkout pages.** Include order summary, pickup selector, validation, loading, error and success states; preserve a clear simulated-payment disclosure.
- [ ] **Step 5: Align pickup choices with the approved pilot list.** Use Kelas, Gedung 1, Kantin, Auditorium; do not accept arbitrary pickup values without a separately defined rule.
- [ ] **Step 6: Verify.** Browser test full cart-to-checkout journey on mobile/desktop; assert client total is never treated as authoritative.
- [ ] **Step 7: Commit.** `feat: add dedicated cart and checkout flow`.

### Task 5: Harden order domain, cut-off, capacity and persistence

**Files:**
- Create: `src/features/orders/rules.js`
- Create: `src/features/orders/service.ts`
- Modify: `src/lib/orders.ts`
- Modify: `src/app/api/orders/route.ts`
- Create: forward-only migration under `supabase/migrations/`
- Test: `tests/orders.test.mjs` (pure `.js` rules), `tests/api/orders.test.mjs` (route/service integration)

**Interfaces:**
- `resolveServiceDate(now: Date): string` and `isWithinOrderingWindow(now: Date): boolean` in `rules.js`; ordering closes at 07:30 Asia/Jakarta and orders after the cut-off roll to the next service date.
- `validatePickupLocation(value: string): PickupLocation` and `calculateOrder(lines, catalog): PricedOrder` in `rules.js`.
- `createOrder(input, repository): Promise<CreatedOrder>`.
- API response remains `{ order, trackingToken }` with HTTP 201; token is returned once only.

- [ ] **Step 1: Add failing tests for price recomputation, invalid IDs, duplicate/invalid add-ons, cut-off boundary, daily 30-portion capacity, and pickup allow-list.**
- [ ] **Step 2: Run unit tests and confirm the expected failures.**
- [ ] **Step 3: Implement pure business rules in `rules.js`.** Cut-off uses Asia/Jakarta; 07:30:00 WIB is closed, and orders after cut-off resolve to the next service date. Capacity counts portions, not order rows.
- [ ] **Step 4: Implement a transactional persistence boundary.** Order and order-item insertion must commit or roll back together. Use a Postgres function/RPC or another transaction-capable server-side mechanism; do not rely on two independent REST inserts plus best-effort cleanup.
- [ ] **Step 5: Add additive migration.** Include only required constraints/indexes/RPC for transactional creation and capacity reservation. Do not edit the historical migration or hardcode a seller UUID into new policy logic.
- [ ] **Step 6: Enforce server-owned seller, catalog price, total and payment status.** Payment remains `simulation`; no endpoint may mark a payment verified from a client action.
- [ ] **Step 7: Verify.** Run `npm test`, API tests against a disposable Supabase test project or repository mock, `npm run typecheck`, and migration validation.
- [ ] **Step 8: Commit.** `feat: enforce MADANG order rules and atomic persistence`.

### Task 6: Customer orders and secure tracking

**Files:**
- Create: `src/app/orders/page.tsx`
- Create: `src/app/orders/[orderNumber]/page.tsx`
- Modify: `src/app/api/orders/[orderNumber]/route.ts`
- Modify: `src/app/layout.tsx` or shared navigation for order entry
- Test: `tests/api/order-tracking.test.mjs`, `tests/browser/order-tracking.spec.ts`

**Interfaces:**
- Tracking API accepts token in an Authorization header, not a query parameter.
- `GET /api/orders/[orderNumber]` returns only the order matching both order number and token hash, with `Cache-Control: no-store`.
- Customer order list must not become a public enumeration endpoint.

- [ ] **Step 1: Add failing tests.** Missing, malformed, wrong and revoked token must not return customer/order details; valid token returns only its matching order.
- [ ] **Step 2: Implement header-based token verification.** Keep SHA-256 hash storage; do not log or persist raw tokens beyond the one-time response.
- [ ] **Step 3: Implement tracking timeline.** Show the four supported states and pickup details; do not imply live courier GPS.
- [ ] **Step 4: Implement order history only for an authenticated customer identity or a separately approved secure guest-token collection.** Do not expose a list by sequential order number.
- [ ] **Step 5: Verify.** Test valid/invalid access, no-store headers, reload, browser Back, and mobile layout.
- [ ] **Step 6: Commit.** `feat: add secure customer order tracking`.

### Task 7: Seller portal authorization and order workflow

**Files:**
- Modify: `src/lib/supabase/server.ts`
- Modify: `src/app/api/seller/orders/route.ts`
- Modify: `src/app/api/seller/orders/[orderNumber]/route.ts`
- Modify: `src/app/seller/orders/page.tsx`
- Modify: seller login/logout routes only if regression tests identify a gap
- Create: forward-only migration/policy update if required
- Test: `tests/api/seller-authorization.test.mjs`, `tests/browser/seller-orders.spec.ts`

**Interfaces:**
- `requireSeller(): Promise<AuthenticatedSeller | null>` returns the authenticated seller identity and active seller record.
- `AuthenticatedSeller` is `{ id: string; authUserId: string; role: "owner" | "staff" }`.
- Every order list query includes `seller_id = authenticatedSeller.id`; add/backfill `orders.seller_id` as a foreign key to `sellers` while retaining the legacy `seller_user_id` column until verified migration parity.
- Status update is compare-and-set from the current state to exactly the next allowed state.

- [ ] **Step 1: Add failing authorization tests.** Unauthenticated user gets 401; seller A cannot read/update seller B's order; invalid transition gets 409.
- [ ] **Step 2: Remove the hardcoded seller UUID dependency from new policy logic.** Resolve `seller_memberships` for the authenticated Supabase user; do not accept seller ID from request body/query as authority.
- [ ] **Step 3: Scope seller list and mutation queries.** Filter by `orders.seller_id = authenticatedSeller.id` even when service-role client is used; use the membership relation in RLS.
- [ ] **Step 4: Keep atomic transition behavior.** Ensure concurrent requests cannot skip or duplicate status transitions; write an audit event for each successful state change if the schema supports it.
- [ ] **Step 5: Improve seller order UI.** Group by status, show pickup location, customer note, line-level add-ons and payment simulation status; do not expose more customer data than operationally necessary.
- [ ] **Step 6: Verify.** Run API and browser tests using two test seller identities; verify seller login/logout and session expiry.
- [ ] **Step 7: Commit.** `fix: enforce seller-scoped order access`.

### Task 8: Profile/favorites, integration QA and release readiness

**Files:**
- Create: `src/app/profile/page.tsx`
- Create: favorites persistence module only if a supported customer identity exists
- Modify: shared navigation and relevant marketplace components
- Modify: `src/app/layout.tsx`, metadata and error/empty states
- Test: `tests/browser/profile.spec.ts`, full `tests/browser` suite, accessibility checks

**Interfaces:**
- Profile displays only account capabilities that are implemented and backed by persisted identity.
- Favorites must not be represented as cross-device persistent if they are only stored in browser state.
- Research demo remains separate and retains the no-order-API invariant.

- [ ] **Step 1: Add failing tests for profile navigation, unauthenticated state, favorites persistence disclosure, and responsive behavior.**
- [ ] **Step 2: Implement the smallest supported profile experience.** If customer authentication is not part of the approved pilot, show a clear guest profile state and defer account-only features rather than inventing authentication.
- [ ] **Step 3: Run complete verification.** `npm ci`, `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:ui`; include mobile widths 360, 375, 390, 430, 768 and desktop 1440px.
- [ ] **Step 4: Run accessibility checks.** No serious/critical axe violations; keyboard flow, visible focus, labels, error announcements and 44px touch targets pass.
- [ ] **Step 5: Run configured Supabase integration checklist.** Create a test order, verify persisted rows, authenticate seller, progress each status, verify customer tracking, then clean up only test data through an explicitly scoped cleanup operation.
- [ ] **Step 6: Record test evidence and known limitations.** No deployment or merge in this task.
- [ ] **Step 7: Commit.** `test: verify MADANG V3 customer and seller journeys`.

---

## Dependency Order

`Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6`

Task 7 may begin after Task 5's seller/order interfaces are stable. Task 8 follows the shared navigation and customer identity decision. Do not start Task 4 against the duplicate catalogs; do not expose checkout until Task 5's server invariants pass.

## Release Gate

A V3 candidate is ready for owner review only when:
- All unit, typecheck, build and browser suites pass.
- Full customer journey creates one persisted order and correct item rows.
- Server totals match the rendered order summary.
- 07:30 WIB cut-off and 30-portion daily capacity are enforced transactionally.
- Seller A cannot access seller B's orders.
- All status transitions are authorized and race-safe.
- Tracking token is not exposed in a URL query or application logs.
- Payment is clearly labeled simulation and no money movement occurs.
- Mobile and desktop checks pass.
- Research demo remains isolated from order APIs.

## Known Decisions Requiring Owner Confirmation Before the Relevant Task

- Confirm the current pilot's cut-off, 30-portion limit, and pickup point list (Kelas, Gedung 1, Kantin, Auditorium) against the latest operating agreement before Task 5.
- Confirm whether customer sign-in is in V3 scope before Task 8. Until confirmed, implement guest behavior only.
- Confirm whether customer order history should be guest-token-based or require customer authentication before Task 6 history work.
- Confirm the Figma palette and exact page/frame mapping before finalizing visual tokens and detailed component dimensions.
