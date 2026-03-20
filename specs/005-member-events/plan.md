# Implementation Plan: Member Events and Attendance

**Branch**: `[005-member-events]` | **Date**: 2026-03-20 | **Spec**: [spec.md](D:\APP\Cercle1000\specs\005-member-events\spec.md)  
**Input**: Feature specification from `D:\APP\Cercle1000\specs\005-member-events\spec.md`

## Summary

Extend the existing event capability into a real member events system so members
can browse upcoming events, understand access conditions, register or join a
waitlist, follow attendance and replay availability, and so administrators can
manage roster operations, capacity, and replay publication without developer
support.

## Technical Context

**Language/Version**: TypeScript 5.7+ on Node.js 22.12+  
**Primary Dependencies**: Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing notification services, Vitest, Playwright  
**Storage**: PostgreSQL 16+ for event, registration, attendance, replay, and audit records  
**Testing**: Vitest for integration and contract coverage of event registration and admin operations, Playwright for member and admin critical flows  
**Target Platform**: Responsive web application with authenticated member and admin areas plus server-side API route handlers  
**Project Type**: Single full-stack web application extending the current production core  
**Performance Goals**: Event catalog and event detail remain usable within 3 seconds on pilot traffic; registration and roster changes are reflected to members within 1 minute; admin roster updates complete within 5 minutes for a standard event  
**Constraints**: Must preserve mobile-first member flows, prevent duplicate registrations, enforce premium-only access correctly, maintain capacity and waitlist integrity, and keep event operations auditable without adding a separate event product  
**Scale/Scope**: Pilot launch for the current member base, dozens of concurrent upcoming events, hundreds of registrations per event, and replay handling for completed premium or member events

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

- [x] Scope and success metrics clearly support a user or business outcome.
  The feature converts community and premium value into repeatable member
  engagement with measurable registration, attendance, and replay usage.
- [x] Mobile-first critical journeys and low-friction usage have been considered.
  The most important flows are catalog browsing, event detail review, and one-tap
  registration from the member experience on mobile.
- [x] Access roles, gated content, and payment-linked entitlements are defined.
  Free, premium, and admin roles determine visibility, registration eligibility,
  and replay access, with premium entitlements remaining the source of truth.
- [x] Administrator workflows can operate the feature without routine code changes.
  Capacity changes, roster management, attendance tracking, and replay publishing
  are explicit admin requirements.
- [x] Work is structured into independently testable user-story increments.
  Registration, waitlist and replay handling, and admin operations can each be
  validated independently after shared event foundations land.

### Post-Design Gate

- [x] Scope and success metrics still map to concrete user and business outcomes.
  The design stays focused on event participation and operational reliability,
  not on broader ticketing or external logistics products.
- [x] Mobile-first delivery is reflected in architecture and validation plans.
  Member-facing work centers on responsive catalog, detail, status, and replay
  screens in the existing authenticated web app.
- [x] Trusted access and commerce integrity are enforced by the design.
  Registration eligibility, waitlist promotion, attendance state, and replay
  access stay tied to role and entitlement checks with traceable status changes.
- [x] Admin-managed growth remains feasible without custom engineering.
  Existing event admin flows are expanded rather than replaced, keeping event
  operations editable inside the back office.
- [x] Delivery remains incrementally testable.
  Shared persistence and event service work unlock member registration first,
  then replay and waitlist behavior, then admin operations.

## Project Structure

### Documentation (this feature)

```text
specs/005-member-events/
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
|-- (member)/
|   `-- evenements-membre/
|       |-- page.tsx
|       `-- [eventSlug]/
|           `-- page.tsx
|-- (admin)/
|   `-- admin/
|       `-- events/
|           |-- page.tsx
|           `-- [eventSlug]/
|               `-- page.tsx
`-- api/
    |-- events/
    |   |-- route.ts
    |   |-- [eventId]/
    |   |   |-- route.ts
    |   |   `-- registrations/
    |   |       `-- route.ts
    |   `-- me/
    |       `-- events/
    |           `-- route.ts
    `-- admin/
        `-- events/
            |-- route.ts
            `-- [eventId]/
                |-- route.ts
                `-- registrations/
                    `-- [registrationId]/
                        `-- route.ts

components/
|-- member/
|   `-- events/
`-- admin/
    `-- events/

lib/
|-- auth/
|-- billing/
|-- notifications/
|-- validation/
`-- events/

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

**Structure Decision**: Reuse the current Next.js monolith and extend the
existing event domain under `lib/events`, member event routes under
`app/(member)/evenements-membre`, and admin event operations under
`app/(admin)/admin/events`. This keeps event access control close to the current
auth, notification, and entitlement flows while avoiding a separate scheduling
or ticketing service.

## Complexity Tracking

No constitution violations are required for this plan. Complexity stays bounded
by extending the current event and registration domain instead of introducing a
second commerce or calendar subsystem.
