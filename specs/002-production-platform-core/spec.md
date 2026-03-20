# Feature Specification: Production core for Le Cercle des 1000

**Feature Branch**: `[002-production-platform-core]`  
**Created**: 2026-03-20  
**Status**: Draft  
**Input**: User description: "Implement production platform core for Le Cercle des 1000: real database wiring, real authentication, admin CRUD, real payments, real learning progression, and automated tests."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in to a real member account (Priority: P1)

A visitor creates a real account, verifies access, signs in later, and finds the
same profile, dashboard state, and member permissions across sessions.

**Why this priority**: Persistent identity is the minimum condition for any real
learning, billing, and admin operations. Without it, the MVP remains a demo.

**Independent Test**: Create a new member account, sign out, sign back in on a
fresh session, and confirm that profile data, dashboard status, and access level
remain consistent.

**Acceptance Scenarios**:

1. **Given** a visitor submits valid registration details, **When** the account
   is created, **Then** a persistent member record and profile are stored and the
   user can complete email verification and sign in.
2. **Given** a member signs in with valid credentials, **When** the session is
   established, **Then** the member reaches the correct authenticated experience
   based on their stored role and account status.
3. **Given** a member requests password recovery, **When** the recovery flow is
   completed successfully, **Then** the old password no longer works and the new
   password unlocks the same account.

---

### User Story 2 - Administer real content and member records (Priority: P1)

An administrator manages actual users, courses, lessons, resources, offers,
events, and public content through a back-office that persists all changes.

**Why this priority**: The program cannot operate or evolve in production unless
administrators can update business-critical data without developer intervention.

**Independent Test**: Sign in as an administrator, create or update a course,
resource, offer, and event, adjust one member's access, then confirm the changes
are visible in the relevant member or public surfaces.

**Acceptance Scenarios**:

1. **Given** an administrator publishes or edits a managed record, **When** the
   action is saved, **Then** the updated data is stored and reflected in the
   corresponding public or member experience.
2. **Given** an administrator changes a member's role or status, **When** the
   update is confirmed, **Then** the member's access rights change immediately
   and consistently.
3. **Given** an administrator reviews dashboard metrics, **When** operational
   data changes, **Then** the dashboard reflects current counts and recent
   activity rather than placeholder values.

---

### User Story 3 - Pay for access and receive real entitlements (Priority: P2)

A member purchases a paid offer using a supported payment method and receives
reliable premium access, billing history, and proof of purchase.

**Why this priority**: Monetization is a core business objective, and payment
flows must become trustworthy before the platform can be launched to real users.

**Independent Test**: Start a checkout for a paid offer, complete a confirmed
payment through the configured provider flow, and verify that the resulting
entitlement, receipt, and billing history persist correctly.

**Acceptance Scenarios**:

1. **Given** a member initiates checkout for a valid offer, **When** payment is
   confirmed by the provider, **Then** the transaction is stored, duplicate
   processing is prevented, and the correct entitlement becomes active.
2. **Given** a member attempts a payment that fails or is cancelled, **When**
   the provider reports the final status, **Then** no premium access is granted
   and the stored transaction status remains accurate.
3. **Given** a member has an active entitlement from a successful purchase,
   **When** the member revisits a premium area later, **Then** access remains
   available according to the stored entitlement rules.

---

### User Story 4 - Resume real learning progress and certifications (Priority: P2)

A member completes lessons over time, resumes from saved progress, unlocks the
next steps correctly, and receives certificate eligibility from real completion data.

**Why this priority**: The learning promise of the platform depends on durable
progress tracking rather than mock completion responses.

**Independent Test**: Start a course, complete a lesson, return later in a fresh
session, confirm progress is preserved, and validate that course completion can
drive certificate availability.

**Acceptance Scenarios**:

1. **Given** a member completes a lesson, **When** the action is recorded,
   **Then** progress persists and the next unlock state is recalculated from
   stored learning data.
2. **Given** a member returns to the platform later, **When** the dashboard and
   course pages load, **Then** the member sees the latest stored progress and
   previously available resources or certificates.
3. **Given** a course completion meets the configured certificate rules, **When**
   the member opens the certificates area, **Then** the member sees a real
   certificate record linked to that completed course.

---

### User Story 5 - Trust the platform through automated verification (Priority: P3)

The team relies on automated tests to catch regressions in identity, admin,
billing, and learning flows before shipping changes.

**Why this priority**: Once the platform uses real persistence and real payments,
manual checks alone become too risky for release confidence.

**Independent Test**: Run the automated test suites and confirm that the core
member, admin, billing, and learning scenarios pass consistently in CI-ready form.

**Acceptance Scenarios**:

1. **Given** core business flows are implemented, **When** automated tests run,
   **Then** they validate the success and failure paths for authentication,
   admin changes, payments, and lesson progression.
2. **Given** a regression is introduced in a protected flow, **When** the test
   suite runs, **Then** at least one automated check fails with actionable
   feedback before release.

### Edge Cases

- A member account is created but remains unverified while attempting to access
  protected content or complete a paid transaction.
- An administrator suspends a member who already has active premium entitlements.
- A payment provider sends the same confirmation callback multiple times.
- A member starts a lesson on one device and resumes on another after progress
  has already changed.
- An administrator edits or unpublishes a course, offer, or event that already
  has member activity attached to it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST replace placeholder member, content, offer, event,
  progress, and billing data with persistent records stored in the production
  data layer.
- **FR-002**: The system MUST persist member accounts, profiles, roles, status,
  and related activity across sessions and devices.
- **FR-003**: Users MUST be able to register, verify their email address, sign
  in, sign out, and reset their password using flows backed by persistent state.
- **FR-004**: The system MUST enforce access rules based on stored account
  status, role, and active entitlements rather than mock or local-only checks.
- **FR-005**: Administrators MUST be able to create, edit, publish, archive, and
  view users, public content, blog posts, courses, lessons, resources, offers,
  and events from the back-office.
- **FR-006**: Administrator changes MUST be stored durably and reflected in the
  corresponding public, member, or admin views without manual code updates.
- **FR-007**: The system MUST maintain an auditable record of payment
  transactions, provider references, final payment status, and the resulting
  entitlements or failures.
- **FR-008**: Members MUST be able to initiate checkout for supported offers and
  receive an accurate stored billing history after the payment flow completes.
- **FR-009**: The system MUST activate, preserve, expire, or revoke entitlements
  based on stored business rules and confirmed payment outcomes.
- **FR-010**: Payment confirmation handling MUST be idempotent so that repeated
  provider callbacks do not create duplicate transactions or duplicate access grants.
- **FR-011**: The system MUST persist lesson progress, completion state, unlock
  state, and certificate eligibility for each member.
- **FR-012**: Members MUST be able to resume courses and lessons from their last
  stored progress state after leaving and returning later.
- **FR-013**: The system MUST derive certificate availability from stored course
  completion rules and completion data rather than placeholder responses.
- **FR-014**: The system MUST provide automated tests covering the success and
  failure paths of authentication, admin CRUD, payment processing, entitlements,
  and learning progression.
- **FR-015**: Automated verification MUST be executable in a repeatable way for
  local development and pre-release validation.

### Key Entities *(include if feature involves data)*

- **Persistent Member**: A real stored user account with credentials, profile,
  role, status, and related access or activity records.
- **Managed Content Record**: A stored admin-managed item such as a page, blog
  post, course, lesson, resource, offer, or event with a lifecycle status.
- **Stored Payment Transaction**: A durable transaction record tied to a member,
  offer, provider reference, final status, and receipt or billing evidence.
- **Entitlement Record**: A stored access grant or restriction created from
  registration, payment, coupon, or admin override rules.
- **Learning Progress Record**: A persistent completion and progress snapshot for
  a member's interaction with lessons, modules, and courses.
- **Certificate Record**: A durable validation artifact linked to a completed
  course and a member who met the configured rules.
- **Automated Verification Suite**: The collection of maintained test scenarios
  that prove the platform’s highest-risk flows continue to work as expected.

## Assumptions & Scope Boundaries

- This feature upgrades the existing MVP scaffold into a production-capable core
  rather than adding a new user-facing domain.
- Community expansion, ambassador workflows, advanced gamification, and new
  marketing channels remain out of scope unless they are needed to support one of
  the listed core priorities.
- Payment support focuses on making the currently planned offer flows real and
  trustworthy, not on adding every future offer type or market variation.
- The goal of automated tests is strong regression protection on core journeys,
  not full exhaustive coverage of every low-risk page in this phase.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of successful member sign-ins in pilot testing restore the
  correct stored profile and access state without manual repair.
- **SC-002**: Administrators can create or update a member, course, resource,
  offer, or event in under 10 minutes with the result visible on the platform
  immediately after save.
- **SC-003**: 95% of confirmed payments activate the correct entitlement and
  billing record within 5 minutes, with no duplicate activation for repeated
  provider callbacks.
- **SC-004**: 90% of members in pilot testing can leave and resume a course
  later without losing their last completed step or unlock state.
- **SC-005**: Automated validation covers all core production flows listed in
  this feature and passes reliably before release on the supported environment.
