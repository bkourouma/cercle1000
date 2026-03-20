# Implementation Plan: Referral Program

**Branch**: `[003-referral-program]` | **Date**: 2026-03-20 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/003-referral-program/spec.md`

## Summary

Add a production referral program to the existing platform so active members can
share personal referral links, new members can be attributed during signup, the
first eligible paid conversion can qualify rewards exactly once, members can
track referral progress from a mobile-friendly dashboard, and administrators can
govern reward rules plus manual adjustments without developer support.

## Technical Context

**Language/Version**: TypeScript 5.7+ on Node.js 22.12+  
**Primary Dependencies**: Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing notification services, Vitest, Playwright  
**Storage**: PostgreSQL 16+ for referral, payment, reward, and audit records  
**Testing**: Vitest for integration and contract coverage of referral capture and qualification, Playwright for member and admin critical flows  
**Target Platform**: Responsive web application with authenticated member and admin areas plus server-side API route handlers  
**Project Type**: Single full-stack web application extending the current production core  
**Performance Goals**: Referral link resolution remains usable within 2 seconds on pilot traffic; referral dashboards load within 3 seconds; reward qualification completes within 5 minutes of final payment confirmation  
**Constraints**: Must preserve mobile-first signup and checkout flows, prevent duplicate qualification and self-referrals, keep rule management admin-operated, and maintain auditability for manual adjustments and reward reversals  
**Scale/Scope**: Pilot launch for all active members as referrers, one referrer per new member, first paid conversion qualification only, and admin reporting for early growth operations

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

- [x] Scope and success metrics clearly support a user or business outcome.
  The feature creates a measurable member-driven acquisition channel and gives
  operations a governed way to run incentives.
- [x] Mobile-first critical journeys and low-friction usage have been considered.
  Referral capture starts from mobile share flows, signup, and checkout, which
  remain the primary UX paths to protect.
- [x] Access roles, gated content, and payment-linked entitlements are defined.
  Referral qualification depends on confirmed paid conversion and reward
  outcomes that may alter member entitlements or benefits.
- [x] Administrator workflows can operate the feature without routine code changes.
  Admin-managed reward rules, reporting, and manual adjustments are part of the
  required scope.
- [x] Work is structured into independently testable user-story increments.
  Qualification, member visibility, and admin governance can each be delivered
  and validated independently after shared foundations.

### Post-Design Gate

- [x] Scope and success metrics still map to concrete user and business outcomes.
  The design stays focused on referral growth, member clarity, and operator
  governance rather than expanding into affiliate or cash-payout systems.
- [x] Mobile-first delivery is reflected in architecture and validation plans.
  Design centers on landing capture, signup, checkout, and dashboard visibility
  in the existing responsive application.
- [x] Trusted access and commerce integrity are enforced by the design.
  Qualification is tied to confirmed first purchase state, reward issuance is
  idempotent, and all manual changes are auditable.
- [x] Admin-managed growth remains feasible without custom engineering.
  Rules, reporting filters, and exception handling are exposed as admin-managed
  platform capabilities.
- [x] Delivery remains incrementally testable.
  Foundational attribution logic unlocks independent member and admin stories
  without requiring the whole program to ship at once.

## Project Structure

### Documentation (this feature)

```text
specs/003-referral-program/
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
|   `-- referrals/
|-- (admin)/
|   `-- admin/
|       `-- referrals/
`-- api/
    |-- referrals/
    `-- admin/
        `-- referrals/

components/
|-- commerce/
|-- member/
|-- admin/
`-- shared/

lib/
|-- auth/
|-- billing/
|-- notifications/
|-- validation/
`-- referrals/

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

**Structure Decision**: Extend the existing Next.js monolith in place by adding
referral-specific domain logic under `lib/referrals`, member and admin routes in
the established route groups, and API handlers alongside the current auth and
billing flows. This keeps referral capture close to signup and payment
qualification while preserving the app's current delivery model.

## Complexity Tracking

No constitution violations are required for this plan. Complexity stays bounded
by reusing the current auth, billing, notification, and admin architecture
instead of introducing a separate affiliate service.
