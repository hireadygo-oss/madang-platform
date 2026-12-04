# MADANG architecture — foundation proposal

Status: **proposal for review**, not production-ready.

## Boundaries
- **Frontend / backend**: A Next.js TypeScript prototype. No ordering route or payment endpoint exists yet.
- **Primary database**: PostgreSQL is proposed; no database, schema migration, or real user information is connected.
- **Authentication**: Google OAuth plus guest checkout planned. Backend must authorize customer, seller, admin, and courier access independently.
- **Payments**: Mock/simulation only during development. Never derive verified payment status from a client button or unverified webhook.
- **Operations**: Meeting-point pickup and classroom delivery by MADANG couriers. A courier marks a handover complete after verifying the order.
- **Reporting**: Google Sheets is a reporting destination, **not** an operational source of truth. No n8n dependency is required.

## Critical backend invariants
1. Use Asia/Jakarta for production date and 07:30 cutoff, with non-service dates handled explicitly.
2. Aggregate capacity cannot exceed 30 portions/day; individual menu quotas are checked transactionally.
3. Unpaid checkout reserves stock for 15 minutes, then releases it. Concurrent checkout must not oversell.
4. Handle payment callbacks idempotently and verify the provider signature when a gateway is selected.
5. Changes after cutoff require admin review; a cancellation does not imply an already-paid refund succeeded.
6. Guest order tracking needs unguessable, revocable/expiring access; never expose orders by sequential number alone.
7. Enforce authorization for each role and record an audit trail for state-changing operations.

## Proposed repository modules (future, not built yet)
- `src/features/catalog` — availability and customization.
- `src/features/checkout` — cart, reservation, order creation.
- `src/features/payments` — gateway interface and mock implementation.
- `src/features/fulfillment` — pickup/classroom dispatch and handover.
- `src/features/auth` — access control.
- `src/features/reporting` — admin KPIs and export integration.

Design: [MADANG Figma](https://www.figma.com/design/BHQM2YJlREKvsLNXgmVHpA/Madang?node-id=16-615). Audit must be approved before production UI implementation.
