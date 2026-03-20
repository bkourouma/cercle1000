# Implementation Plan: Cercle1000 Platform MVP

**Branch**: `[001-cercle-platform-mvp]` | **Date**: 2026-03-20 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/001-cercle-platform-mvp/spec.md`

## Summary

Build the first production-ready release of Le Cercle des 1000 as a single
mobile-first web application that combines a public acquisition site, a member
learning space, paid access activation, and an administrator back-office. The
implementation will use a single Next.js App Router codebase with PostgreSQL for
core data, Prisma for data access, Auth.js for session-based authentication, and
REST-style route handlers for member, admin, and payment workflows.

## Technical Context

**Language/Version**: TypeScript 5.4+ on Node.js 22.12+  
**Primary Dependencies**: Next.js App Router, React, Prisma ORM, Auth.js, PostgreSQL driver, payment provider SDK selected for card + Mobile Money coverage, transactional email provider SDK  
**Storage**: PostgreSQL 16+ for transactional data; object storage for lesson media, downloadable resources, and generated certificates  
**Testing**: Vitest for unit/service tests, integration tests for route handlers and data access, Playwright for end-to-end mobile-critical journeys  
**Target Platform**: Responsive web application for modern mobile and desktop browsers, plus server runtime for scheduled and webhook-driven flows  
**Project Type**: Single full-stack web application with public marketing pages, member area, admin back-office, and internal API routes  
**Performance Goals**: Public pages render usable content within 2.5 seconds on a typical 4G mobile connection; authenticated dashboard pages become interactive within 3 seconds for pilot data volumes; successful payment confirmation activates access within 5 minutes  
**Constraints**: Mobile-first UX, secure role-based route protection, payment and entitlement idempotency, support for card and Mobile Money at launch, administrator self-service for routine content and offer operations  
**Scale/Scope**: MVP for the first 1,000 members, four primary access levels, dozens of courses/resources, recurring and one-time offers, and basic event management

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

- [x] Scope and success metrics clearly support a user or business outcome.
  The spec anchors the MVP in acquisition, learning, monetization, and admin
  efficiency, with measurable success criteria in `SC-001` to `SC-006`.
- [x] Mobile-first critical journeys and low-friction usage have been considered.
  The constitution requires mobile-first delivery and the spec explicitly calls
  out mobile success in `SC-006`.
- [x] Access roles, gated content, and payment-linked entitlements are defined.
  `FR-004`, `FR-018`, `FR-019`, and `FR-021` define roles, gated access, payment
  activation, and certificate eligibility.
- [x] Administrator workflows can operate the feature without routine code changes.
  `FR-023` to `FR-025` require content, offer, and member operations from the
  back-office.
- [x] Work is structured into independently testable user-story increments.
  User stories 1 through 4 are independently testable and ordered by value.

### Post-Design Gate

- [x] Scope and success metrics still map to concrete user and business outcomes.
  Research and design keep the MVP limited to public site, member learning,
  payments, events, and admin management.
- [x] Mobile-first delivery is reflected in architecture and validation plans.
  The design uses a single responsive web app and reserves Playwright coverage
  for mobile-critical conversion, learning, and checkout flows.
- [x] Trusted access and commerce integrity are enforced by the design.
  Data model and contracts include roles, entitlements, payment transaction
  states, and idempotent payment callbacks.
- [x] Admin-managed growth remains feasible without custom engineering.
  Contracts expose CRUD-style admin operations for users, courses, resources,
  offers, and events inside one managed application boundary.
- [x] Delivery remains incrementally testable.
  Contracts and data model map cleanly to the P1-P3 stories without requiring a
  multi-service split.

## Project Structure

### Documentation (this feature)

```text
specs/001-cercle-platform-mvp/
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
    |-- auth/
    |-- checkout/
    |-- events/
    |-- learning/
    |-- me/
    `-- webhooks/

components/
|-- marketing/
|-- learning/
|-- commerce/
`-- admin/

lib/
|-- auth/
|-- billing/
|-- content/
|-- learning/
|-- notifications/
`-- validation/

prisma/
|-- schema.prisma
`-- migrations/

public/
|-- images/
`-- downloads/

tests/
|-- contract/
|-- e2e/
|-- integration/
`-- unit/
```

**Structure Decision**: Use a single Next.js application instead of splitting
frontend and backend. This keeps the MVP operationally simple, matches the
constitution's outcome-driven and admin-managed principles, and still supports
public pages, member dashboards, admin tooling, route handlers, and payment
webhooks within one deployable unit.

## Complexity Tracking

No constitution violations or exceptional complexity justifications were needed
for this plan. The selected architecture intentionally avoids an early
multi-service split, custom authentication stack, or duplicated admin tooling.
