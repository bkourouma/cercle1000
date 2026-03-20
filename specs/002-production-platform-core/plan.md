# Implementation Plan: Production Platform Core

**Branch**: `[002-production-platform-core]` | **Date**: 2026-03-20 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/002-production-platform-core/spec.md`

## Summary

Replace the current scaffold and mock-backed flows with production-capable
platform foundations: Prisma-backed persistence, real Auth.js-based identity,
admin CRUD over stored content and users, payment provider integration with
durable transactions and entitlements, persisted learning progression, and a
repeatable automated test suite for the highest-risk flows.

## Technical Context

**Language/Version**: TypeScript 5.4+ on Node.js 22.12+  
**Primary Dependencies**: Next.js App Router, React, Prisma ORM, Auth.js, PostgreSQL driver, password hashing library, payment provider SDK for card and Mobile Money, transactional email SDK, Vitest, Playwright  
**Storage**: PostgreSQL 16+ for application data; object storage for downloadable resources and generated certificate files  
**Testing**: Vitest for unit and integration tests, Playwright for end-to-end flows, Prisma-backed test fixtures or seed data for repeatable scenarios  
**Target Platform**: Responsive web application with server-rendered member/admin routes and API route handlers  
**Project Type**: Single full-stack web application upgrading an existing MVP scaffold into a production-capable core  
**Performance Goals**: Authentication and dashboard retrieval remain usable within 3 seconds for pilot traffic; payment confirmation activates entitlements within 5 minutes; admin save actions reflect in downstream views immediately after persistence  
**Constraints**: Must preserve current route structure where practical, eliminate mock-only business state from critical flows, keep admin operations self-service, and ensure idempotent payment processing and role-safe access control  
**Scale/Scope**: Existing MVP domains only: identity, admin CRUD, commerce, learning progression, certificates, and tests for the first production-ready release

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

- [x] Scope and success metrics clearly support a user or business outcome.
  The feature upgrades the MVP from demo state to production-capable usage by
  enabling trusted identity, admin operations, monetization, and learning continuity.
- [x] Mobile-first critical journeys and low-friction usage have been considered.
  The upgrade preserves the mobile-first app and hardens the same key journeys
  that members and admins already use.
- [x] Access roles, gated content, and payment-linked entitlements are defined.
  The specification explicitly targets real role enforcement, real payments, and
  entitlement-driven access.
- [x] Administrator workflows can operate the feature without routine code changes.
  Real admin CRUD is a first-class goal of this feature.
- [x] Work is structured into independently testable user-story increments.
  Identity, admin persistence, payments, learning progression, and tests are
  organized as discrete production-readiness increments.

### Post-Design Gate

- [x] Scope and success metrics still map to concrete user and business outcomes.
  Design work stays focused on replacing mocks in the existing MVP rather than
  expanding product scope.
- [x] Mobile-first delivery is reflected in architecture and validation plans.
  Existing responsive routes are preserved and regression-tested rather than rebuilt.
- [x] Trusted access and commerce integrity are enforced by the design.
  The design introduces persistent auth state, idempotent payment handling, and
  durable entitlement and progression records.
- [x] Admin-managed growth remains feasible without custom engineering.
  Admin CRUD is backed by persistent records and route-level APIs.
- [x] Delivery remains incrementally testable.
  The plan allows auth/database, admin CRUD, payments, and learning progression
  to be delivered in sequence with automated verification.

## Project Structure

### Documentation (this feature)

```text
specs/002-production-platform-core/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   `-- openapi.yaml
`-- tasks.md
```

### Source Code (repository root)

```text
app/
|-- (public)/
|-- (member)/
|-- (admin)/
`-- api/

components/
|-- admin/
|-- auth/
|-- commerce/
|-- learning/
|-- marketing/
`-- navigation/

lib/
|-- admin/
|-- auth/
|-- billing/
|-- content/
|-- events/
|-- learning/
|-- notifications/
`-- validation/

prisma/
|-- migrations/
|-- schema.prisma
`-- seed.ts

tests/
|-- contract/
|-- e2e/
|-- integration/
`-- unit/
```

**Structure Decision**: Keep the current single Next.js application and replace
mock-backed services inside it. This avoids unnecessary rewrites while
concentrating effort on production behavior, persistence, and verification.

## Complexity Tracking

No constitution violations are required for this plan. Complexity is constrained
by staying inside the existing app boundary and upgrading services in place.
