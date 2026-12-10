# MADANG V3 — Approved Product & Technical Design

**Status:** Approved by project owner on 10 December 2026  
**Baseline:** `final/madang-v3` at `86f017fba2a0930f03dcc4e71aa2daca5a82b9fd`  
**Implementation strategy:** Incremental refactor; preserve the existing backend and proven behaviors.

## Intent

Evolve MADANG from a single-kitchen ordering prototype into a food-first, multi-seller-ready homemade-food marketplace, while keeping the initial operational pilot focused on Dapur Mba Yuna. The experience must make food discovery simple and make ordering, pickup, and order status understandable.

## Goals

- Homepage prioritizes food discovery and active kitchens.
- Marketplace information architecture supports multiple sellers and campus/location filtering without implying unavailable sellers are active.
- Seller profile separates Menu, Tentang Dapur, and Ulasan.
- Cart and checkout form a clear, dedicated flow rather than relying on a modal checkout.
- Orders are validated and priced on the server, persisted in Supabase, and trackable with an unguessable customer token.
- Seller dashboard exposes only the seller's own orders and allows valid status transitions.
- Desktop and mobile layouts are usable, accessible, and tested.
- Preserve existing working backend capabilities; avoid a ground-up rewrite.

## Non-goals

- Live payment processing or money movement.
- Automated delivery/logistics dispatch.
- Activating multiple real sellers or campuses as part of this release.
- Replacing Supabase or the Next.js application stack.
- Building a complex recommendation engine or full consumer social network.

## Product structure

1. Homepage: header/navigation, campus/location context, concise hero, active kitchen highlight, menu recommendations, coming-soon kitchens, footer.
2. Explore: search, category and campus filters, seller listing, availability and favorites.
3. Seller profile: Menu, Tentang Dapur, Ulasan; menu remains the primary view.
4. Cart and dedicated checkout: line-level quantity/customization, pickup selection, order summary, payment-method disclosure, submit.
5. Orders: active order, status, detail, pickup information, history.
6. Profile: customer identity, favorites, settings, FAQ and help.
7. Seller portal: authenticated order queue and guarded status progression.

## Design direction

- Keep the recognizable MADANG identity and existing Plus Jakarta Sans Variable foundation.
- Food-first composition; concise copy; strong food photography; clear seller identity.
- Proposed palette: brand orange `#F47721`, warm orange `#FFB45C`, warm cream `#FFF1DF`, charcoal `#25211E`. Treat these as proposed tokens to compare against the approved Figma source before finalizing.
- Establish semantic color, spacing, typography, radius, control, card, status, and responsive tokens.
- Mobile navigation and primary ordering actions must remain reachable; target touch areas at least 44 CSS px.

## Technical constraints

- Retain Next.js App Router, React, TypeScript, Supabase SSR/Auth/PostgreSQL, Zod, and the existing Node test and Playwright setup.
- Keep service-role credentials server-only. Never expose them to browser bundles or commit secrets.
- Do not trust client-provided prices, totals, seller identity, status, or payment verification.
- Tracking access must use a high-entropy token; store only its hash.
- Seller authorization and row scoping must be enforced server-side and in database policy design.
- Payment remains explicitly simulated until a separately approved payment integration exists.
- Do not deploy, merge to main, change production secrets, or run destructive database operations as part of implementation without separate approval.

## Approaches considered

1. **Full frontend rebuild:** maximum freedom but high regression risk and unnecessary duplication of existing order, tracking, auth, and seller functionality.
2. **Incremental refactor (approved):** consolidate the duplicate demo/MVP data and flows, replace the UI in testable slices, and preserve backend capabilities while fixing verified security/data-integrity gaps.
3. **Keep current usability demo and add new pages beside it:** lowest short-term effort but leaves split catalogs, inconsistent checkout, and duplicate experiences in place.

**Decision:** Approach 2. It gives MADANG one coherent customer journey without discarding the existing backend investment.

## Decisions left to the implementer

- Introduce focused domain modules only where they reduce duplication or make business rules testable.
- Prefer additive, reversible migrations and server-side transaction boundaries.
- Keep demo-only behaviors isolated from real order APIs.
- Treat multi-seller and multi-campus as data-model/readiness requirements, not a claim that multiple sellers are operational.
- Where older documents conflict with current code, document the mismatch and preserve the stricter security behavior; ask the owner before changing a business rule that affects live operations.
