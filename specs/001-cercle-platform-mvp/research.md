# Phase 0 Research: Cercle1000 Platform MVP

## Decision 1: Use a single Next.js App Router application for the MVP

- **Decision**: Build the public website, member space, admin back-office, and
  internal route handlers inside one Next.js App Router application.
- **Rationale**: The MVP needs fast iteration, consistent access control, and
  low operational overhead. A single application reduces duplicated routing,
  authentication, deployment, and shared UI work while keeping public, member,
  and admin experiences cohesive.
- **Alternatives considered**:
  - Split frontend and backend services: rejected because it adds deployment and
    integration overhead before the team has validated the core journeys.
  - Separate admin application: rejected because the constitution prioritizes
    simple administrator operations over early architectural separation.

## Decision 2: Standardize the runtime on Node.js 22.12+ with TypeScript 5.4+

- **Decision**: Use Node.js 22.12 or newer and TypeScript 5.4 or newer for the
  initial implementation baseline.
- **Rationale**: Official Next.js installation guidance requires at least Node
  20.9, while Prisma's current system requirements require Node `^20.19.0`,
  `^22.12.0`, or `^24.0.0` and TypeScript 5.4+ when TypeScript is used. Node
  22.12+ satisfies both toolchains cleanly and aligns with an LTS-friendly
  production baseline.
- **Alternatives considered**:
  - Node.js 20.9: rejected because it satisfies the Next.js minimum but not the
    current Prisma minimum.
  - Node.js 24.x: rejected for MVP planning because Node 22.12+ offers a safer
    compatibility baseline while still meeting current official requirements.

## Decision 3: Use Auth.js for session-based authentication and server-side access enforcement

- **Decision**: Use Auth.js with session-based authentication, email
  verification, password reset, and server-side role/entitlement checks.
- **Rationale**: The feature requires secure member access, role distinctions,
  and route protection across public, member, and admin areas. Auth.js is the
  officially documented Next.js-friendly authentication solution and fits a
  single-app architecture without introducing a second identity platform for the
  MVP.
- **Alternatives considered**:
  - Build custom authentication from scratch: rejected because it increases
    security risk and slows delivery.
  - External auth SaaS as the primary identity system: rejected for MVP planning
    because it adds vendor coupling without unique product value at this stage.

## Decision 4: Keep PostgreSQL as the system of record and separate binary assets into object storage

- **Decision**: Store transactional data in PostgreSQL and keep downloadable or
  media-heavy assets in object storage referenced by metadata records.
- **Rationale**: The MVP includes user records, learning progress, payments,
  offers, event registrations, and certificates, which benefit from relational
  integrity. Separating binary files keeps the database focused on transactional
  consistency and allows certificates, lesson files, and resource downloads to
  scale independently.
- **Alternatives considered**:
  - Store files directly in the database: rejected because it complicates
    backups, increases storage costs, and is unnecessary for the expected asset
    mix.
  - Use document storage for all data: rejected because relational access rights,
    payments, and progress tracking are central to the feature.

## Decision 5: Implement provider-agnostic billing with webhook-driven access activation

- **Decision**: Design billing around a provider abstraction that supports card
  and Mobile Money through a launch-market payment provider, and finalize member
  access by processing provider callbacks or webhooks idempotently.
- **Rationale**: The business requirement is payment support adapted to African
  markets, but the exact vendor can vary by target country. A provider-agnostic
  billing module preserves launch flexibility while meeting the non-negotiable
  integrity requirement that paid access is granted exactly once after confirmed
  payment.
- **Alternatives considered**:
  - Hard-code a single payment provider deep into the domain model: rejected
    because Mobile Money coverage differs by market and the product is intended
    to scale regionally.
  - Manual payment validation and manual access activation: rejected because it
    breaks the monetization and admin-operability goals of the MVP.

## Decision 6: Use REST-style route handlers and OpenAPI contracts

- **Decision**: Model APIs as REST-style JSON endpoints exposed through Next.js
  route handlers and document them in OpenAPI.
- **Rationale**: The MVP needs predictable contracts for member actions, admin
  operations, and payment callbacks. REST keeps the surface area understandable
  for a mixed public/member/admin platform and makes the contract files easy to
  validate and share.
- **Alternatives considered**:
  - GraphQL: rejected because it adds schema/runtime complexity without a clear
    need for flexible client-driven aggregation in the first release.
  - Unspecified ad-hoc endpoints: rejected because it weakens reviewability and
    coordination across the learning, commerce, and admin domains.

## Decision 7: Cover critical quality gates with unit, integration, and end-to-end tests

- **Decision**: Use Vitest for unit/service tests, integration tests for route
  handlers and data workflows, and Playwright for end-to-end coverage of mobile
  conversion, learning progression, payment confirmation, and admin publishing.
- **Rationale**: The constitution requires independent, testable delivery and
  mobile-critical validation. This test mix gives fast feedback for domain rules
  while still covering cross-cutting journeys that include authentication,
  entitlements, and administrator workflows.
- **Alternatives considered**:
  - End-to-end tests only: rejected because it slows iteration and makes domain
    failures harder to isolate.
  - Unit tests only: rejected because the highest-risk failures involve
    integrations across auth, billing, entitlements, and role-based access.

## Decision 8: Launch with email and in-app notifications

- **Decision**: Support transactional email and in-app notifications in the MVP,
  while keeping WhatsApp and other messaging channels out of scope until phase 2.
- **Rationale**: The specification requires clear lifecycle communication, but
  the assumptions already limit the MVP scope. Email plus in-app notification
  covers welcome, payment, event, certificate, and content alerts with less
  operational complexity.
- **Alternatives considered**:
  - Add WhatsApp in the MVP: rejected because it increases delivery complexity
    and channel governance before the core flows are validated.
  - Email only: rejected because in-app notification history improves member
    clarity inside the dashboard.

## References

- [Next.js installation requirements](https://nextjs.org/docs/pages/getting-started/installation)
- [Next.js documentation overview](https://nextjs.org/docs)
- [Prisma system requirements](https://www.prisma.io/docs/orm/reference/system-requirements)
- [Prisma supported databases](https://www.prisma.io/docs/orm/reference/supported-databases)
- [Auth.js overview](https://authjs.dev/)
