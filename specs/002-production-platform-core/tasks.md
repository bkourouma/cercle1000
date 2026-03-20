# Tasks: Production Platform Core

**Input**: Design documents from `/specs/002-production-platform-core/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: Automated tests are a required deliverable for this feature, so test tasks are included alongside implementation work.

**Organization**: Tasks are grouped by user story to preserve independently testable increments.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel once dependencies are satisfied and the work does not touch the same files.
- **[Story]**: Uses `US1` through `US5` for traceability.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare the current scaffold for real persistence, provider integrations, and automated verification.

- [X] T001 Update environment templates and runtime documentation in `D:\APP\Cercle1000\.env.example` and `D:\APP\Cercle1000\README.md`
- [X] T002 [P] Add dependency and script updates for auth, Prisma workflows, and test execution in `D:\APP\Cercle1000\package.json`
- [X] T003 [P] Add shared test helpers and fixture folders in `D:\APP\Cercle1000\tests\integration\fixtures\` and `D:\APP\Cercle1000\tests\contract\fixtures\`
- [X] T004 [P] Align lint, TypeScript, and test configuration with the production-core phase in `D:\APP\Cercle1000\eslint.config.mjs`, `D:\APP\Cercle1000\tsconfig.json`, `D:\APP\Cercle1000\vitest.config.ts`, and `D:\APP\Cercle1000\playwright.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared production foundations before story work begins.

**CRITICAL**: No user story work starts before this phase is complete.

- [X] T005 Expand the production Prisma schema for sessions, verification, password reset, audit-safe payments, and durable progression in `D:\APP\Cercle1000\prisma\schema.prisma`
- [X] T006 Create production-ready migrations and seed scenarios in `D:\APP\Cercle1000\prisma\migrations\` and `D:\APP\Cercle1000\prisma\seed.ts`
- [X] T007 [P] Replace mock database wiring with reusable Prisma repositories in `D:\APP\Cercle1000\lib\db.ts` and `D:\APP\Cercle1000\lib\`
- [X] T008 [P] Implement production environment validation for database, auth, email, storage, and payment credentials in `D:\APP\Cercle1000\lib\env.ts`
- [X] T009 [P] Add shared error mapping, API response helpers, and audit-friendly logging utilities in `D:\APP\Cercle1000\lib\api.ts`, `D:\APP\Cercle1000\lib\errors.ts`, and `D:\APP\Cercle1000\lib\logging.ts`
- [X] T010 [P] Replace mock role cookies with persistent session and permission plumbing in `D:\APP\Cercle1000\auth.ts`, `D:\APP\Cercle1000\middleware.ts`, and `D:\APP\Cercle1000\types\next-auth.d.ts`

**Checkpoint**: Production foundations are ready for story implementation.

---

## Phase 3: User Story 1 - Sign in to a real member account (Priority: P1)

**Goal**: Deliver persistent registration, verification, login, session handling, and password recovery.

**Independent Test**: Register a member, verify the account, sign in, sign out, sign back in, and confirm the same account and profile state are restored.

### Tests for User Story 1

- [X] T011 [P] [US1] Add integration tests for registration, login, and password reset in `D:\APP\Cercle1000\tests\integration\auth-flows.test.ts`
- [X] T012 [P] [US1] Add end-to-end tests for visitor-to-member onboarding in `D:\APP\Cercle1000\tests\e2e\auth-onboarding.spec.ts`

### Implementation for User Story 1

- [X] T013 [P] [US1] Implement persistent user, profile, session, and token repositories in `D:\APP\Cercle1000\lib\auth\user-repository.ts` and `D:\APP\Cercle1000\lib\auth\token-repository.ts`
- [X] T014 [P] [US1] Implement password hashing, verification, and reset domain logic in `D:\APP\Cercle1000\lib\auth\password-service.ts` and `D:\APP\Cercle1000\lib\auth\user-service.ts`
- [X] T015 [US1] Replace placeholder auth handlers with persistent registration and recovery flows in `D:\APP\Cercle1000\app\api\auth\register\route.ts`, `D:\APP\Cercle1000\app\api\auth\login\route.ts`, `D:\APP\Cercle1000\app\api\auth\password-reset\request\route.ts`, and `D:\APP\Cercle1000\app\api\auth\password-reset\confirm\route.ts`
- [X] T016 [US1] Implement email verification delivery and token consumption in `D:\APP\Cercle1000\lib\notifications\email-verification.ts` and `D:\APP\Cercle1000\app\api\auth\[...nextauth]\route.ts`
- [X] T017 [US1] Persist and load real profile state in `D:\APP\Cercle1000\app\api\me\profile\route.ts` and `D:\APP\Cercle1000\app\(member)\dashboard\page.tsx`

**Checkpoint**: User Story 1 works independently against real stored identity data.

---

## Phase 4: User Story 2 - Administer real content and member records (Priority: P1)

**Goal**: Make the admin back-office persist users, content, courses, resources, offers, and events.

**Independent Test**: Admin users can create or update real records and immediately see the results reflected in member or public experiences.

### Tests for User Story 2

- [X] T018 [P] [US2] Add integration tests for admin CRUD and access changes in `D:\APP\Cercle1000\tests\integration\admin-crud.test.ts`
- [X] T019 [P] [US2] Add end-to-end tests for admin content and member management in `D:\APP\Cercle1000\tests\e2e\admin-management.spec.ts`

### Implementation for User Story 2

- [X] T020 [P] [US2] Implement persistent admin repositories for users and content records in `D:\APP\Cercle1000\lib\admin\user-admin-service.ts` and `D:\APP\Cercle1000\lib\content\admin-content-service.ts`
- [X] T021 [P] [US2] Implement persistent course, resource, offer, and event admin services in `D:\APP\Cercle1000\lib\learning\course-admin-service.ts`, `D:\APP\Cercle1000\lib\content\resource-admin-service.ts`, `D:\APP\Cercle1000\lib\billing\offer-admin-service.ts`, and `D:\APP\Cercle1000\lib\events\event-admin-service.ts`
- [X] T022 [US2] Replace admin API placeholders with database-backed CRUD handlers in `D:\APP\Cercle1000\app\api\admin\users\route.ts`, `D:\APP\Cercle1000\app\api\admin\users\[userId]\access\route.ts`, `D:\APP\Cercle1000\app\api\admin\courses\route.ts`, `D:\APP\Cercle1000\app\api\admin\resources\route.ts`, `D:\APP\Cercle1000\app\api\admin\offers\route.ts`, and `D:\APP\Cercle1000\app\api\admin\events\route.ts`
- [X] T023 [US2] Replace admin dashboard and management screens with persisted data views in `D:\APP\Cercle1000\app\(admin)\admin\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\users\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\content\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\courses\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\resources\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\offers\page.tsx`, and `D:\APP\Cercle1000\app\(admin)\admin\events\page.tsx`
- [X] T024 [US2] Replace admin analytics placeholders with live operational aggregates in `D:\APP\Cercle1000\lib\admin\metrics-service.ts`, `D:\APP\Cercle1000\lib\admin\activity-service.ts`, and `D:\APP\Cercle1000\app\(admin)\admin\analytics\page.tsx`

**Checkpoint**: User Story 2 works independently with real stored admin operations.

---

## Phase 5: User Story 3 - Pay for access and receive real entitlements (Priority: P2)

**Goal**: Connect real payment initiation, callback reconciliation, billing persistence, and entitlement activation.

**Independent Test**: A member completes a sandbox payment and receives one durable transaction and one correct entitlement activation.

### Tests for User Story 3

- [X] T025 [P] [US3] Add integration tests for checkout, webhook reconciliation, and entitlement idempotency in `D:\APP\Cercle1000\tests\integration\payments-and-entitlements.test.ts`
- [X] T026 [P] [US3] Add end-to-end tests for member purchase flows in `D:\APP\Cercle1000\tests\e2e\member-checkout.spec.ts`

### Implementation for User Story 3

- [X] T027 [P] [US3] Implement provider-backed billing and transaction repositories in `D:\APP\Cercle1000\lib\billing\provider.ts`, `D:\APP\Cercle1000\lib\billing\transaction-service.ts`, and `D:\APP\Cercle1000\lib\billing\receipt-service.ts`
- [X] T028 [P] [US3] Implement persistent offer, coupon, and entitlement domain logic in `D:\APP\Cercle1000\lib\billing\offer-service.ts`, `D:\APP\Cercle1000\lib\billing\coupon-service.ts`, and `D:\APP\Cercle1000\lib\billing\entitlement-service.ts`
- [X] T029 [US3] Replace checkout and billing API placeholders with real provider and database flows in `D:\APP\Cercle1000\app\api\offers\route.ts`, `D:\APP\Cercle1000\app\api\checkout\sessions\route.ts`, `D:\APP\Cercle1000\app\api\me\transactions\route.ts`, and `D:\APP\Cercle1000\app\api\payments\webhooks\provider\route.ts`
- [X] T030 [US3] Replace billing and access-gate UI with persisted transaction and entitlement state in `D:\APP\Cercle1000\app\(member)\billing\page.tsx`, `D:\APP\Cercle1000\app\(member)\billing\history\page.tsx`, and `D:\APP\Cercle1000\components\commerce\access-gate.tsx`
- [X] T031 [US3] Persist event registration eligibility tied to real entitlements in `D:\APP\Cercle1000\lib\events\registration-service.ts`, `D:\APP\Cercle1000\app\api\events\route.ts`, and `D:\APP\Cercle1000\app\api\events\[eventId]\registrations\route.ts`

**Checkpoint**: User Story 3 works independently with real sandbox payment behavior.

---

## Phase 6: User Story 4 - Resume real learning progress and certifications (Priority: P2)

**Goal**: Store lesson progress, derive unlock state, and drive certificates from durable completion data.

**Independent Test**: A member completes a lesson, returns later, and sees the same stored progress, unlocks, and certificate state.

### Tests for User Story 4

- [X] T032 [P] [US4] Add integration tests for lesson completion, unlock recalculation, and certificate eligibility in `D:\APP\Cercle1000\tests\integration\learning-progression.test.ts`
- [X] T033 [P] [US4] Add end-to-end tests for course resume behavior in `D:\APP\Cercle1000\tests\e2e\learning-resume.spec.ts`

### Implementation for User Story 4

- [X] T034 [P] [US4] Replace mock learning repositories with Prisma-backed course, lesson, resource, and progress services in `D:\APP\Cercle1000\lib\learning\course-repository.ts`, `D:\APP\Cercle1000\lib\learning\lesson-repository.ts`, `D:\APP\Cercle1000\lib\learning\progress-service.ts`, and `D:\APP\Cercle1000\lib\learning\unlock-service.ts`
- [X] T035 [P] [US4] Implement persistent certificate derivation and retrieval in `D:\APP\Cercle1000\lib\learning\certificate-service.ts` and `D:\APP\Cercle1000\app\api\me\certificates\route.ts`
- [X] T036 [US4] Replace course, lesson, library, and completion APIs with database-backed behavior in `D:\APP\Cercle1000\app\api\courses\route.ts`, `D:\APP\Cercle1000\app\api\courses\[courseSlug]\route.ts`, `D:\APP\Cercle1000\app\api\library\resources\route.ts`, and `D:\APP\Cercle1000\app\api\learning\lessons\[lessonId]\complete\route.ts`
- [X] T037 [US4] Replace member learning and certificate screens with persisted progression data in `D:\APP\Cercle1000\app\(member)\courses\page.tsx`, `D:\APP\Cercle1000\app\(member)\courses\[courseSlug]\page.tsx`, `D:\APP\Cercle1000\app\(member)\lessons\[lessonId]\page.tsx`, `D:\APP\Cercle1000\app\(member)\library\page.tsx`, `D:\APP\Cercle1000\app\(member)\certificates\page.tsx`, and `D:\APP\Cercle1000\components\member\dashboard\learning-summary.tsx`

**Checkpoint**: User Story 4 works independently with real stored learning continuity.

---

## Phase 7: User Story 5 - Trust the platform through automated verification (Priority: P3)

**Goal**: Make the hardened production core verifiable through repeatable automated checks.

**Independent Test**: Run the automated suites and confirm core auth, admin, billing, and learning scenarios pass in a clean environment.

### Tests for User Story 5

- [X] T038 [P] [US5] Add contract verification coverage for key API flows in `D:\APP\Cercle1000\tests\contract\auth.contract.test.ts`, `D:\APP\Cercle1000\tests\contract\admin.contract.test.ts`, `D:\APP\Cercle1000\tests\contract\billing.contract.test.ts`, and `D:\APP\Cercle1000\tests\contract\learning.contract.test.ts`
- [X] T039 [P] [US5] Add end-to-end smoke coverage for the full production core in `D:\APP\Cercle1000\tests\e2e\production-core-smoke.spec.ts`

### Implementation for User Story 5

- [X] T040 [US5] Add shared database-backed test fixtures and teardown helpers in `D:\APP\Cercle1000\tests\integration\fixtures\database.ts` and `D:\APP\Cercle1000\tests\integration\fixtures\auth.ts`
- [X] T041 [US5] Add CI-ready test execution documentation and commands in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\002-production-platform-core\quickstart.md`

**Checkpoint**: User Story 5 proves the production core can be regression-tested automatically.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Close out production-readiness gaps across all stories.

- [X] T042 [P] Add migration-safe seed scenarios for member, admin, billing, and learning test data in `D:\APP\Cercle1000\prisma\seed.ts`
- [X] T043 [P] Harden notification delivery for verification, password reset, payment, and certificate flows in `D:\APP\Cercle1000\lib\notifications\service.ts`
- [X] T044 Verify full local release validation in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\002-production-platform-core\quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup depends on nothing.
- Foundational depends on Setup and blocks all user stories.
- US1 and US2 begin after Foundational.
- US3 depends on Foundational and benefits from US1 identity being complete.
- US4 depends on Foundational and benefits from US2 content persistence.
- US5 depends on the core flows of US1-US4 being materially implemented.
- Polish depends on all desired stories being complete.

### User Story Dependencies

- **US1**: first production increment after foundations.
- **US2**: can proceed after foundations, but user and auth persistence help admin member operations.
- **US3**: depends practically on US1 for real member identity.
- **US4**: depends practically on persisted course and user records.
- **US5**: depends on the production behavior introduced in US1-US4.

### Parallel Opportunities

- `T002`, `T003`, and `T004` can run in parallel after `T001`.
- `T007` through `T010` can run in parallel after `T005` and `T006`.
- Within each user story, test tasks can be developed in parallel with repository scaffolding once contracts are stable.
- Admin domain services, billing domain services, and learning domain services can be split across contributors once the foundational schema is fixed.

## Parallel Example: User Story 1

```text
T011 Add integration tests for registration, login, and password reset
T013 Implement persistent user, profile, session, and token repositories
T014 Implement password hashing, verification, and reset domain logic
```

## Parallel Example: User Story 3

```text
T025 Add integration tests for checkout, webhook reconciliation, and entitlement idempotency
T027 Implement provider-backed billing and transaction repositories
T028 Implement persistent offer, coupon, and entitlement domain logic
```

## Implementation Strategy

### MVP First For This Phase

1. Complete Setup and Foundational.
2. Deliver US1 real identity.
3. Deliver US2 admin CRUD.
4. Stop and validate before starting monetization.

### Incremental Delivery

1. Real database + auth
2. Real admin CRUD
3. Real payments
4. Real learning progression
5. Automated verification

### Parallel Team Strategy

1. Engineer A: schema, auth, and shared persistence
2. Engineer B: admin CRUD
3. Engineer C: payments and entitlements after auth foundations land
4. Engineer D: learning progression and certificates once repositories are stable

## Notes

- All tasks include exact file paths and follow the required checklist format.
- This branch is intended to replace mocks and placeholders, not to expand the product domain.
