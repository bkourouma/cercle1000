# Quickstart: Production Platform Core

## Goal

Use this phase to convert the scaffolded MVP into a production-capable
application while keeping the current routing and page structure intact.

## Implementation Order

1. Replace mock-backed auth and member services with Prisma-backed persistence.
2. Add real credential validation, password hashing, verification, and recovery.
3. Replace admin placeholders with persistent CRUD flows.
4. Connect a real payment provider and reconcile confirmed transactions into entitlements.
5. Persist lesson progression, unlock logic, and certificate eligibility.
6. Add automated tests across the hardened flows.

## Environment Expectations

- PostgreSQL available for development and test runs
- Payment provider credentials for a sandbox environment
- Email provider credentials for verification and password recovery
- Object storage credentials for certificate or downloadable asset references

## Minimum Validation Flow

1. Register a new member and verify the account.
2. Sign in and confirm member state persists after sign-out/sign-in.
3. Create or edit a course and offer from the admin interface.
4. Complete a sandbox payment and confirm the entitlement activates once.
5. Complete a lesson, reload the app, and confirm progress persists.
6. Run lint, type-check, automated tests, and production build.

## Automated Verification Commands

Run the local regression pipeline in this order:

```bash
npm run lint
npx tsc --noEmit
npm run test:integration
npm run test:contract
npm run build
```

Run the browser smoke path when seeded data and a local database are available:

```bash
npx playwright test tests/e2e/production-core-smoke.spec.ts
```

Shared database-backed helpers for future integration expansion live in:

- `D:\APP\Cercle1000\tests\integration\fixtures\database.ts`
- `D:\APP\Cercle1000\tests\integration\fixtures\auth.ts`

## Validation Status

Validated locally on March 20, 2026:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run test:integration`
- `npm run test:contract`
- `npm run test:ci`
- `npm run build`
- `npm run prisma:seed`
- `npx playwright test tests/e2e/production-core-smoke.spec.ts`
