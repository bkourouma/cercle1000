# Tasks: Cercle1000 Platform MVP

**Input**: Design documents from `/specs/001-cercle-platform-mvp/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: No standalone test-writing tasks are included because the feature spec does not require TDD explicitly. Validation, hardening, and quickstart verification tasks are still included.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel when dependencies are already satisfied and the tasks touch different files.
- **[Story]**: Maps story work to `US1`, `US2`, `US3`, or `US4`.
- Every task below includes exact file paths.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the monolithic Next.js application and shared repository structure.

- [X] T001 Initialize the application manifest and baseline scripts in `D:\APP\Cercle1000\package.json`, `D:\APP\Cercle1000\tsconfig.json`, `D:\APP\Cercle1000\next.config.ts`, and `D:\APP\Cercle1000\eslint.config.mjs`
- [X] T002 [P] Create the planned directory structure in `D:\APP\Cercle1000\app\`, `D:\APP\Cercle1000\components\`, `D:\APP\Cercle1000\lib\`, `D:\APP\Cercle1000\prisma\`, `D:\APP\Cercle1000\public\`, and `D:\APP\Cercle1000\tests\`
- [X] T003 [P] Add environment and bootstrap templates in `D:\APP\Cercle1000\.env.example` and `D:\APP\Cercle1000\README.md`
- [X] T004 [P] Configure development tooling in `D:\APP\Cercle1000\vitest.config.ts`, `D:\APP\Cercle1000\playwright.config.ts`, `D:\APP\Cercle1000\postcss.config.js`, and `D:\APP\Cercle1000\app\globals.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Put the core data, auth, validation, storage, and billing foundations in place before story work starts.

**CRITICAL**: No user story work begins until this phase is complete.

- [X] T005 Create the initial Prisma schema for identity, learning, commerce, events, certificates, and notifications in `D:\APP\Cercle1000\prisma\schema.prisma`
- [X] T006 Create the first migration and seed scaffold in `D:\APP\Cercle1000\prisma\migrations\` and `D:\APP\Cercle1000\prisma\seed.ts`
- [X] T007 [P] Implement environment parsing and database access helpers in `D:\APP\Cercle1000\lib\env.ts` and `D:\APP\Cercle1000\lib\db.ts`
- [X] T008 [P] Implement Auth.js configuration and the auth entrypoint in `D:\APP\Cercle1000\auth.ts` and `D:\APP\Cercle1000\app\api\auth\[...nextauth]\route.ts`
- [X] T009 [P] Implement role, entitlement, and middleware guards in `D:\APP\Cercle1000\lib\auth\permissions.ts` and `D:\APP\Cercle1000\middleware.ts`
- [X] T010 [P] Implement shared request validation schemas in `D:\APP\Cercle1000\lib\validation\auth.ts`, `D:\APP\Cercle1000\lib\validation\profile.ts`, `D:\APP\Cercle1000\lib\validation\learning.ts`, and `D:\APP\Cercle1000\lib\validation\commerce.ts`
- [X] T011 [P] Implement notification, storage, and certificate infrastructure services in `D:\APP\Cercle1000\lib\notifications\service.ts`, `D:\APP\Cercle1000\lib\content\storage.ts`, and `D:\APP\Cercle1000\lib\learning\certificate-service.ts`
- [X] T012 [P] Implement billing provider abstraction and idempotent webhook helpers in `D:\APP\Cercle1000\lib\billing\provider.ts`, `D:\APP\Cercle1000\lib\billing\checkout-service.ts`, and `D:\APP\Cercle1000\lib\billing\webhook-handler.ts`
- [X] T013 Create the shared application shell, session-aware navigation, and protected route layout in `D:\APP\Cercle1000\app\layout.tsx`, `D:\APP\Cercle1000\components\navigation\site-header.tsx`, and `D:\APP\Cercle1000\components\navigation\member-nav.tsx`

**Checkpoint**: Foundation ready. User stories can now proceed independently.

---

## Phase 3: User Story 1 - Convertir un visiteur en membre (Priority: P1)

**Goal**: Deliver the public acquisition experience and turn a visitor into a signed-in free member with dashboard access.

**Independent Test**: A visitor can land on the homepage, navigate public pages, create a free account, verify identity, sign in, and reach the member dashboard without manual intervention.

- [X] T014 [P] [US1] Build the public landing page and marketing sections in `D:\APP\Cercle1000\app\(public)\page.tsx` and `D:\APP\Cercle1000\components\marketing\hero.tsx`
- [X] T015 [P] [US1] Build public program, pricing, FAQ, and contact pages in `D:\APP\Cercle1000\app\(public)\program\page.tsx`, `D:\APP\Cercle1000\app\(public)\pricing\page.tsx`, `D:\APP\Cercle1000\app\(public)\faq\page.tsx`, and `D:\APP\Cercle1000\app\(public)\contact\page.tsx`
- [X] T016 [P] [US1] Build sign-up, sign-in, and password reset screens in `D:\APP\Cercle1000\app\(public)\signup\page.tsx`, `D:\APP\Cercle1000\app\(public)\signin\page.tsx`, `D:\APP\Cercle1000\app\(public)\forgot-password\page.tsx`, and `D:\APP\Cercle1000\components\auth\auth-form.tsx`
- [X] T017 [US1] Implement registration, login, and password-reset endpoints from the contract in `D:\APP\Cercle1000\app\api\auth\register\route.ts`, `D:\APP\Cercle1000\app\api\auth\login\route.ts`, `D:\APP\Cercle1000\app\api\auth\password-reset\request\route.ts`, and `D:\APP\Cercle1000\app\api\auth\password-reset\confirm\route.ts`
- [X] T018 [US1] Implement user onboarding, profile persistence, and email verification flows in `D:\APP\Cercle1000\lib\auth\user-service.ts`, `D:\APP\Cercle1000\app\api\me\profile\route.ts`, and `D:\APP\Cercle1000\lib\notifications\email-verification.ts`
- [X] T019 [US1] Implement the initial member dashboard with onboarding state and gated upgrade prompts in `D:\APP\Cercle1000\app\(member)\dashboard\page.tsx` and `D:\APP\Cercle1000\components\member\dashboard\welcome-panel.tsx`

**Checkpoint**: User Story 1 is independently functional and demoable.

---

## Phase 4: User Story 2 - Suivre une formation et sa progression (Priority: P1)

**Goal**: Deliver the learning catalog, lesson consumption, resource library, progress tracking, and certificate-ready completion flow.

**Independent Test**: A signed-in member can browse courses, open a course, complete a lesson, access allowed resources, and see progress update on the dashboard and certificate state become evaluable.

- [X] T020 [P] [US2] Implement course, module, lesson, resource, and progress repositories in `D:\APP\Cercle1000\lib\learning\course-repository.ts`, `D:\APP\Cercle1000\lib\learning\lesson-repository.ts`, and `D:\APP\Cercle1000\lib\learning\progress-service.ts`
- [X] T021 [P] [US2] Build the member course catalog and course detail pages in `D:\APP\Cercle1000\app\(member)\courses\page.tsx`, `D:\APP\Cercle1000\app\(member)\courses\[courseSlug]\page.tsx`, and `D:\APP\Cercle1000\components\learning\course-catalog\course-grid.tsx`
- [X] T022 [P] [US2] Build the lesson player and resource library screens in `D:\APP\Cercle1000\app\(member)\lessons\[lessonId]\page.tsx`, `D:\APP\Cercle1000\app\(member)\library\page.tsx`, and `D:\APP\Cercle1000\components\learning\resource-library\resource-list.tsx`
- [X] T023 [US2] Implement course and library endpoints from the contract in `D:\APP\Cercle1000\app\api\courses\route.ts`, `D:\APP\Cercle1000\app\api\courses\[courseSlug]\route.ts`, and `D:\APP\Cercle1000\app\api\library\resources\route.ts`
- [X] T024 [US2] Implement lesson completion, unlock rules, and dashboard learning summaries in `D:\APP\Cercle1000\app\api\learning\lessons\[lessonId]\complete\route.ts`, `D:\APP\Cercle1000\lib\learning\unlock-service.ts`, and `D:\APP\Cercle1000\components\member\dashboard\learning-summary.tsx`
- [X] T025 [US2] Implement certificate eligibility, member certificate listing, and completion metadata in `D:\APP\Cercle1000\app\(member)\certificates\page.tsx`, `D:\APP\Cercle1000\app\api\me\certificates\route.ts`, and `D:\APP\Cercle1000\lib\learning\certificate-service.ts`

**Checkpoint**: User Story 2 is independently functional and demoable.

---

## Phase 5: User Story 3 - Acheter une offre et debloquer des acces premium (Priority: P2)

**Goal**: Deliver offer discovery, checkout creation, payment confirmation, premium entitlement activation, billing history, and event registration.

**Independent Test**: A free member can choose an offer, start checkout, receive a confirmed payment callback, unlock premium access, and see the transaction in billing history without manual admin action.

- [X] T026 [P] [US3] Build offer discovery and billing entry pages in `D:\APP\Cercle1000\app\(public)\offers\page.tsx`, `D:\APP\Cercle1000\app\(member)\billing\page.tsx`, and `D:\APP\Cercle1000\components\commerce\offer-cards\offer-grid.tsx`
- [X] T027 [P] [US3] Implement offer, coupon, entitlement, and transaction services in `D:\APP\Cercle1000\lib\billing\offer-service.ts`, `D:\APP\Cercle1000\lib\billing\coupon-service.ts`, `D:\APP\Cercle1000\lib\billing\entitlement-service.ts`, and `D:\APP\Cercle1000\lib\billing\transaction-service.ts`
- [X] T028 [US3] Implement offer listing, checkout creation, and transaction history endpoints in `D:\APP\Cercle1000\app\api\offers\route.ts`, `D:\APP\Cercle1000\app\api\checkout\sessions\route.ts`, and `D:\APP\Cercle1000\app\api\me\transactions\route.ts`
- [X] T029 [US3] Implement payment callback processing, receipt persistence, and idempotent entitlement activation in `D:\APP\Cercle1000\app\api\payments\webhooks\provider\route.ts`, `D:\APP\Cercle1000\lib\billing\webhook-handler.ts`, and `D:\APP\Cercle1000\lib\billing\receipt-service.ts`
- [X] T030 [US3] Implement premium access gates and billing history UI in `D:\APP\Cercle1000\components\commerce\access-gate.tsx`, `D:\APP\Cercle1000\app\(member)\billing\history\page.tsx`, and `D:\APP\Cercle1000\components\member\dashboard\billing-summary.tsx`
- [X] T031 [US3] Implement event discovery and registration flows in `D:\APP\Cercle1000\app\(public)\events\page.tsx`, `D:\APP\Cercle1000\app\api\events\route.ts`, `D:\APP\Cercle1000\app\api\events\[eventId]\registrations\route.ts`, and `D:\APP\Cercle1000\lib\events\registration-service.ts`

**Checkpoint**: User Story 3 is independently functional and demoable.

---

## Phase 6: User Story 4 - Administrer les contenus, les offres et les membres (Priority: P3)

**Goal**: Deliver the admin back-office for managing members, content, courses, resources, offers, events, and top-level business metrics.

**Independent Test**: An administrator can sign in, manage member access, publish content and offers, create events, and review operational metrics without developer assistance.

- [X] T032 [P] [US4] Build the admin layout, dashboard shell, and navigation in `D:\APP\Cercle1000\app\(admin)\admin\layout.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\page.tsx`, and `D:\APP\Cercle1000\components\admin\admin-nav.tsx`
- [X] T033 [P] [US4] Implement admin user management screens and search API in `D:\APP\Cercle1000\app\(admin)\admin\users\page.tsx`, `D:\APP\Cercle1000\app\api\admin\users\route.ts`, and `D:\APP\Cercle1000\app\api\admin\users\[userId]\access\route.ts`
- [X] T034 [P] [US4] Implement admin public-content and blog management in `D:\APP\Cercle1000\app\(admin)\admin\content\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\blog\page.tsx`, and `D:\APP\Cercle1000\lib\content\admin-content-service.ts`
- [X] T035 [P] [US4] Implement admin course and resource management in `D:\APP\Cercle1000\app\(admin)\admin\courses\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\resources\page.tsx`, `D:\APP\Cercle1000\app\api\admin\courses\route.ts`, and `D:\APP\Cercle1000\app\api\admin\resources\route.ts`
- [X] T036 [P] [US4] Implement admin offer and event management in `D:\APP\Cercle1000\app\(admin)\admin\offers\page.tsx`, `D:\APP\Cercle1000\app\(admin)\admin\events\page.tsx`, `D:\APP\Cercle1000\app\api\admin\offers\route.ts`, and `D:\APP\Cercle1000\app\api\admin\events\route.ts`
- [X] T037 [US4] Implement admin metrics and activity views in `D:\APP\Cercle1000\app\(admin)\admin\analytics\page.tsx`, `D:\APP\Cercle1000\lib\admin\metrics-service.ts`, and `D:\APP\Cercle1000\lib\admin\activity-service.ts`

**Checkpoint**: User Story 4 is independently functional and demoable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improve resilience, usability, and release readiness across the complete MVP.

- [X] T038 [P] Optimize mobile-first performance, imagery, and loading states in `D:\APP\Cercle1000\app\(public)\page.tsx`, `D:\APP\Cercle1000\components\marketing\`, and `D:\APP\Cercle1000\public\images\`
- [X] T039 [P] Implement the in-app notification center and member notification surfaces in `D:\APP\Cercle1000\app\(member)\notifications\page.tsx`, `D:\APP\Cercle1000\components\member\dashboard\notification-panel.tsx`, and `D:\APP\Cercle1000\lib\notifications\service.ts`
- [X] T040 Harden access control, webhook idempotency, and error handling in `D:\APP\Cercle1000\middleware.ts`, `D:\APP\Cercle1000\lib\auth\permissions.ts`, `D:\APP\Cercle1000\lib\billing\webhook-handler.ts`, and `D:\APP\Cercle1000\app\api\`
- [X] T041 Validate the bootstrap and MVP walkthrough against the design docs in `D:\APP\Cercle1000\specs\001-cercle-platform-mvp\quickstart.md` and `D:\APP\Cercle1000\README.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup** has no dependencies and starts immediately.
- **Phase 2: Foundational** depends on Phase 1 and blocks all user story work.
- **Phase 3: US1** depends on Phase 2.
- **Phase 4: US2** depends on Phase 2 and can begin in parallel with US1 once foundational work is complete.
- **Phase 5: US3** depends on Phase 2 and benefits from US1 authentication and dashboard surfaces being available.
- **Phase 6: US4** depends on Phase 2 and can progress alongside US2 and US3 when shared data foundations are stable.
- **Phase 7: Polish** depends on completion of the desired user stories.

### User Story Dependency Graph

- **US1**: independent after Foundational.
- **US2**: independent after Foundational, with optional reuse of US1 dashboard/navigation shells.
- **US3**: independent after Foundational, with practical reuse of US1 member auth and dashboard entry points.
- **US4**: independent after Foundational, with practical reuse of shared auth, validation, and repository layers.

### Recommended Completion Order

1. Setup
2. Foundational
3. US1 for MVP release
4. US2 for learning value
5. US3 for monetization
6. US4 for operational autonomy
7. Polish and release validation

### Parallel Opportunities

- `T002`, `T003`, and `T004` can run in parallel after `T001`.
- `T007` through `T012` can run in parallel after `T005` and `T006`.
- In US1, `T014`, `T015`, and `T016` can run in parallel.
- In US2, `T020`, `T021`, and `T022` can run in parallel.
- In US3, `T026` and `T027` can run in parallel before API wiring.
- In US4, `T032` through `T036` can be split across multiple contributors after the admin shell is agreed.

---

## Parallel Example: User Story 1

```text
T014 Build the public landing page and marketing sections
T015 Build public program, pricing, FAQ, and contact pages
T016 Build sign-up, sign-in, and password reset screens
```

## Parallel Example: User Story 2

```text
T020 Implement course, module, lesson, resource, and progress repositories
T021 Build the member course catalog and course detail pages
T022 Build the lesson player and resource library screens
```

## Parallel Example: User Story 3

```text
T026 Build offer discovery and billing entry pages
T027 Implement offer, coupon, entitlement, and transaction services
```

## Parallel Example: User Story 4

```text
T033 Implement admin user management screens and search API
T034 Implement admin public-content and blog management
T035 Implement admin course and resource management
T036 Implement admin offer and event management
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. Validate the independent test for US1 before expanding scope.

### Incremental Delivery

1. Deliver US1 to validate acquisition and onboarding.
2. Deliver US2 to validate learning and progress.
3. Deliver US3 to validate monetization and entitlement activation.
4. Deliver US4 to hand daily operations to administrators.
5. Finish with Phase 7 hardening and release verification.

### Parallel Team Strategy

1. One engineer completes Setup plus Foundational platform services.
2. A second engineer can start US1 pages once auth and validation are stable.
3. A third engineer can take US2 learning surfaces after repositories are in place.
4. US3 and US4 can be split once shared billing and admin primitives exist.

---

## Notes

- Every task follows the required checklist format with checkbox, task ID, and file path.
- User story tasks all include `[US#]` labels.
- `[P]` appears only on tasks that can run concurrently after dependencies are satisfied.
- US1 is the suggested MVP scope because it proves acquisition and onboarding with the smallest releasable slice.
