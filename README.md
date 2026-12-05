# MADANG

**Campus food pre-order platform · development foundation**

MADANG starts with **Dapur Mba Yuna** as the pilot seller and is designed so later iterations can support multiple sellers.

> **Prototype only:** The proposed frontend preview includes menu search, category filters, and a simulated cart. It does not accept real orders, payments, or personal data.

## Confirmed MVP scope
- Pre-order cutoff **07.30 WIB (Asia/Jakarta)**; late orders roll to the next available production day.
- Maximum **30 portions per day**, individual menu limits, and a **15-minute unpaid stock hold**.
- Menu customization, addons, quantities, and seller notes.
- Google login plus guest checkout.
- Meeting-point pickup or classroom delivery, with manual handover verification by MADANG staff.
- Customer, seller, admin, and courier views.
- Payment simulation during development; real gateway, refund details, and delivery fees remain undecided.
- Reports exported to Google Sheets later; the primary database will remain source of truth.

## Development preview
The proposed starter is **Next.js + TypeScript**. It is a technical starting point, subject to review before the transaction features are built.

Requires Node.js compatible with Next.js 16 (>=20.9).

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. The starter is static only. Run `npm run typecheck` and `npm run build` after dependency installation. A committed `package-lock.json` and GitHub Actions checks make frontend dependency installation reproducible.

## Documentation
- [Architecture & safety boundaries](docs/architecture.md)
- [Initial product backlog](docs/backlog.md)
- [Design audit scope](docs/design-audit.md)
- [Food-first frontend V1 scope and limitations](docs/home-v1.md)
- [Contributing & approval rules](CONTRIBUTING.md)

## Source design
[Original MADANG Figma design](https://www.figma.com/design/BHQM2YJlREKvsLNXgmVHpA/Madang?node-id=16-615)

## Governance
All future feature work goes through a branch and Pull Request. **No merge or deployment without owner approval.** No production credentials, paid AI services, or real payment operations are authorized.

The earlier n8n experiment is not part of this foundation.
