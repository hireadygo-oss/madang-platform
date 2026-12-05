# MADANG Food-first Homepage V1

**Status:** Frontend preview for review; no order, payment, login, or backend integration.

## Sources and constraints
- Original Figma: https://www.figma.com/design/BHQM2YJlREKvsLNXgmVHpA/Madang?node-id=16-615
- Exported visual references available from the project: Page 1 Beranda, Page 2 Jelajah, and Page 6 Dapur Mba Yuna.
- Figma connector was unable to read the original live file in this implementation pass (permissions), so this is a **visual adaptation**, not a pixel-perfect Figma conversion.
- The official MADANG logo is referenced from the existing project WordPress media; all food illustrations are **explicit placeholders** until the real, approved product photographs can be made available as local assets. Do not imply these are accurate photographs.

## Implementation and rationale
- Orange hero with a campus location pin, search field, and category chips.
- Food-first card grid with 5 known example menus/prices, derived from readable reference frames.
- Intro banner and food-first kitchen card for the pilot Dapur Mba Yuna.
- Responsive layout: 5 columns desktop, 3 mid-width, 2 mobile.
- Search and category filters work locally without networking.
- Cart is a frontend **simulation** only and deliberately has no checkout/payments or stock reservation.
- Layout and wording communicate pre-order context without claiming real availability or operational state.
- No n8n integration.

## Checks
- `npm test` verifies catalog filtering, currency formatting, and simulated totals.
- `npm run typecheck` and `npm run build` run via GitHub Actions.
- The check workflow produces an npm lockfile as a temporary artifact; commit the verified lockfile and change installation to `npm ci` before merging.
- Visual parity with Figma and accessibility testing need a browser preview pass and real photo assets.

## Follow-on work (requires separate approval)
- Add official product photos (no screenshot crops) and match Figma typography/spacing precisely.
- Add individual product details and official real-time pricing data.
- Implement persistent cart, live inventory, cutoff rules, 15-minute reservation, authentication, and backend.
- Link a dev preview deployment if approved. Never use a production payment gateway in this branch.
