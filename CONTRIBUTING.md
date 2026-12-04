# Contributing to MADANG

## Review-first development
1. Create a branch from `main` (`feat/*`, `fix/*`, `docs/*`).
2. Document acceptance criteria before implementation; use tests for feature work.
3. Open a Pull Request with summary, test evidence, risks, screenshots when applicable, and rollback considerations.
4. Require the project owner's approval before merging or deploying.
5. Protect secrets, tokens and real customer data; commit only placeholders.

## AI coding safeguards
- Work only within the approved branch/task scope.
- Do not weaken tests or permission checks to pass CI.
- Do not change payment state handling, database schema, or authentication without a specific approved plan.
- No paid API, production deployment or external service activation without permission.

## Local preview
Requires Node.js compatible with the selected Next.js version (Next.js 16 requires Node.js >=20.9).
Run `npm install`, then `npm run dev`. A lockfile must be committed after dependency verification.
This preview is static and **does not take orders**.
