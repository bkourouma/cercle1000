# Phase 0 Research: Production Platform Core

## Decision 1: Replace mocks incrementally instead of rewriting the app structure

- **Decision**: Upgrade the existing Next.js application in place by swapping
  mock-backed services for persistent implementations behind the same route and
  component boundaries.
- **Rationale**: The current scaffold already builds and exercises the intended
  user journeys. Reusing that structure reduces risk and keeps effort focused on
  production behavior rather than UI or routing churn.
- **Alternatives considered**:
  - Rewrite the app structure before persistence: rejected because it delays the
    highest-value business improvements.
  - Introduce separate backend services now: rejected because the MVP does not
    yet need multi-service operational complexity.

## Decision 2: Treat Prisma as the primary replacement boundary for mock services

- **Decision**: Refactor `lib/*` services into repository or domain-service
  layers backed by Prisma queries and mutations.
- **Rationale**: The current scaffold already centralizes most business behavior
  in service files. Swapping those implementations keeps route handlers and UI
  changes manageable while improving data integrity.
- **Alternatives considered**:
  - Query Prisma directly from pages and routes: rejected because it spreads
    persistence logic across the app and weakens maintainability.

## Decision 3: Use Auth.js with persistent user, session, and token state

- **Decision**: Replace the placeholder credentials flow with persistent user
  records, hashed passwords, email verification, password reset tokens, and
  durable role-aware session handling.
- **Rationale**: The current auth setup proves the route shape but not the
  production behavior. Auth.js remains the right integration point, but it must
  be connected to stored identity state.
- **Alternatives considered**:
  - Continue with cookie-only mock role handling: rejected because it provides no
    real security or account continuity.
  - Introduce a separate identity provider immediately: rejected because it adds
    migration cost without being required for the current scope.

## Decision 4: Introduce audit-safe payment processing with explicit provider mapping

- **Decision**: Implement a real payment integration using provider-specific
  checkout initiation plus webhook or callback reconciliation into stored
  transactions and entitlements.
- **Rationale**: Real monetization requires a durable ledger of transaction
  states and idempotent event handling. The existing billing boundary in `lib`
  is a good insertion point for that logic.
- **Alternatives considered**:
  - Manually activate entitlements after payment: rejected because it is error-prone
    and fails the monetization trust requirement.
  - Collapse transaction and entitlement logic into one record: rejected because
    stored entitlements must remain derived and independently reviewable.

## Decision 5: Persist learning progression at lesson granularity first

- **Decision**: Store progress at lesson level and derive module/course progress,
  unlock state, and certificate eligibility from that durable record.
- **Rationale**: Lesson-level persistence is the smallest reliable building block
  that supports resume behavior, unlock logic, dashboards, and certificates.
- **Alternatives considered**:
  - Track progress only at course level: rejected because it is too coarse for
    unlock flows and resume state.

## Decision 6: Make tests target production-risk flows, not just component rendering

- **Decision**: Prioritize automated tests around auth, admin persistence,
  payment confirmation, entitlement enforcement, and lesson progression.
- **Rationale**: Those flows are the most failure-sensitive once mocks are
  removed. The test suite should prove behavior, not only page rendering.
- **Alternatives considered**:
  - Broad low-signal snapshot coverage first: rejected because it adds maintenance
    cost without protecting the riskiest business behaviors.
