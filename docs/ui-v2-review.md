# MADANG UI V2 review

Branch `feat/madang-ui-v2`, base `feat/food-first-home-v1`. PR #2 unchanged.

Warm Food Marketplace: official Figma photo crops, local Plus Jakarta Sans, warm orange/cream tokens, compact hero, consistent SVG icons, larger cards and Dapur Mba Yuna introduction. Four desktop columns, two tablet columns, one mobile column. No fabricated metrics or generated photos.

## Verification — 5 December 2026

- npm ci: passed.
- npm test: 4 passed.
- npm run typecheck: passed.
- npm run build: passed, homepage statically prerendered.
- CHROMIUM_PATH=/usr/bin/chromium npm run test:ui: 12 passed at 1440×900, 768×1024 and 390×844. Final test-results status passed.
- Search/filter/empty state, add/remove/subtotal, navigation, search submission focus, Tab/Shift+Tab, Escape and focus restoration tested.
- Axe WCAG 2 A/AA and 2.1 AA: no violations on tested homepage states. No overflow, missing images or console errors on localhost; visible controls meet 44×44px.
- Fixed dialog keyboard focus escape and compressed mobile intro layout.
- Cloud 127.0.0.1 HMR WebSocket failures prevented hydration; localhost works and is used in tests. Dev server required restart after dependency installation and Cloud restart.
- Existing Node MODULE_TYPELESS_PACKAGE_JSON warning remains; no build/test failure. Chromium tested; complete accessibility and cross-browser certification are not claimed.

## Screenshots

| View | Before | After |
| --- | --- | --- |
| Desktop | [V1](screenshots/ui-v2/before-desktop.png) | [V2](screenshots/ui-v2/after-desktop.png) |
| Mobile | [V1](screenshots/ui-v2/before-mobile.png) | [V2](screenshots/ui-v2/after-mobile.png) |
| Tablet | — | [V2](screenshots/ui-v2/after-tablet.png) |

Full-page captures: `/workspace/shared/madang-v2/after-{desktop,tablet,mobile}.png`. Dev preview: http://localhost:3000 inside Cloud only.

## Owner review

Visual sign-off and confirmation of five example menu prices/content before production. Additional menus and real availability require separate work. Official assets are 477×264 isolated exports of existing Figma layers; provenance and consulted skills are in [the plan](plans/2026-12-05-madang-ui-v2.md). Fontsource includes the OFL font license.

No merge, deployment, Figma edits, paid services, backend, authentication, new checkout or real payments. Rollback by reverting the V2 commit or closing its draft PR; V1 is untouched.
