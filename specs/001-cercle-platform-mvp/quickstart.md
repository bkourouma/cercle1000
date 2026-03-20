# Quickstart: Cercle1000 Platform MVP

## Purpose

This quickstart describes the intended bootstrap path for implementing and
running the MVP defined in this feature plan.

## Prerequisites

- Node.js 22.12+ installed locally
- A PostgreSQL 16+ database available for development
- An object storage bucket or local-compatible file storage for uploads
- A transactional email account for verification and lifecycle notifications
- A payment provider account that supports cards and Mobile Money in the target
  launch market

## Recommended Environment Variables

Create a local environment file with values for:

```bash
DATABASE_URL=
AUTH_SECRET=
AUTH_URL=
EMAIL_FROM=
EMAIL_PROVIDER_API_KEY=
PAYMENT_PROVIDER_NAME=
PAYMENT_PROVIDER_API_KEY=
PAYMENT_PROVIDER_WEBHOOK_SECRET=
OBJECT_STORAGE_BUCKET=
OBJECT_STORAGE_REGION=
OBJECT_STORAGE_ACCESS_KEY=
OBJECT_STORAGE_SECRET_KEY=
APP_BASE_URL=
```

## Bootstrap Sequence

1. Initialize the application as a single Next.js App Router project in the
   repository root.
2. Add Prisma, Auth.js, the PostgreSQL driver, the selected payment SDK, test
   tooling, and any validation/helpers needed by the plan.
3. Create the base application structure from `plan.md`:
   - `app/(public)`
   - `app/(member)`
   - `app/(admin)`
   - `app/api`
   - `components`
   - `lib`
   - `prisma`
   - `tests`
4. Translate `data-model.md` into the initial schema and run the first
   migration.
5. Seed development data for:
   - an admin account
   - a free member account
   - one published course with modules and lessons
   - one resource pack
   - one free offer and one paid offer
   - one upcoming event
6. Implement the OpenAPI contracts in `contracts/openapi.yaml` as route handlers
   and page actions.
7. Add email verification, sign-in, password reset, and admin/member guards.
8. Connect payment callbacks so confirmed transactions activate entitlements.

## Local Development Flow

```bash
npm install
npx prisma migrate dev
npm run dev
```

Open the app locally and validate these MVP flows:

1. Visitor lands on the public site and creates a free account.
2. Member signs in, opens the dashboard, starts a course, and completes a
   lesson.
3. Member purchases a paid offer and sees access activate.
4. Admin signs in, publishes content, and updates a member's access.

## Test Strategy

Run the planned suites regularly during implementation:

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
```

Prioritize automated coverage for:

- registration and login
- premium access enforcement
- payment confirmation and idempotent entitlement creation
- course progression and certificate eligibility
- admin publishing and member access adjustments

## Release Readiness Checklist

- Public pages are mobile-usable on a mid-quality connection.
- Free and premium access rules behave correctly for member and admin journeys.
- Payment confirmation triggers exactly one entitlement activation.
- Event capacity and registration status changes are consistent.
- Admins can manage content and offers without code changes.
