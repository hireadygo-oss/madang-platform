# MADANG order MVP — UAS development log

## Approved scope and safety

Branch `feat/madang-order-mvp` is based on `feat/madang-ui-v2`; prior PRs remain unchanged. Guest checkout, seller-only dashboard, order status tracking, simulated QRIS/cash. No money movement, deployment, merge, secret in Git, or service role key in browser.

## Architecture

Next.js App Router + TypeScript, Supabase Free PostgreSQL and Supabase Auth. Public guest checkout uses server-side route handlers and an unguessable tracking token; only a hash is stored, and the token is returned once to the customer. Seller dashboard uses Supabase Auth and server-side verification against an allow-listed seller user ID. RLS denies public table access; order creation and status transitions happen only in server-side handlers using a server secret after validation. Seller reads/updates are scoped to the authorized seller account. Never expose the service-role key to client code.

Order state machine: `pending_confirmation` → `processing` → `ready_for_pickup` → `completed`; only seller may advance one step. Mock payment records method and `simulation` status only. Checkout recomputes prices against the server catalog; client totals are not trusted.

## Work sequence / acceptance

1. Add schema migration, constraints, indexes, RLS, seller allow-list and setup docs. No credentials required.
2. Add server validation/order service with injectable repository, tests for amount calculation, IDs/tokens, validation, and allowed transitions.
3. Implement detail/add-ons, quantity/cart, checkout/pickup notes, mock payment, receipt + secret tracking URL.
4. Add Supabase Auth seller login/dashboard/status updates; no public order listing.
5. Add cross-device integration checklist for a configured Supabase project, browser tests for guest flow and seller workflow, mobile and desktop.
6. Run npm ci, unit, typecheck, build, browser tests; write report; commit/push and create separate draft PR based on V2.

## Supabase setup (to do after code is ready)

1. Create a Supabase Free project in the user's account; choose a strong database password and region. Do not share the password in chat or commit it. Invite/configure one seller account in Supabase Auth.
2. In Project Settings → API, put Project URL, anon/publishable key, and server-only service-role secret into local `.env.local` as documented. Set seller Auth user UUID in server-only env. Then apply the checked-in SQL migration (Dashboard SQL Editor or Supabase CLI) and verify Auth login and cross-device orders.

## Progress log

- 2026-12-05: inspected V2; frontend-only with five sample menu items; no order, auth, DB, or backend APIs. Branch created from V2 commit `b24b133`.
- Testing and implementation outcomes will be appended here; no Supabase credentials are available yet.
