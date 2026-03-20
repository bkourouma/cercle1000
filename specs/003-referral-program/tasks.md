# Tasks: Referral Program

**Input**: Design documents from `/specs/003-referral-program/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: This feature specification does not require a dedicated TDD-first test phase, so tasks focus on implementation and end-to-end validation of the referral journeys.

**Organization**: Tasks are grouped by user story to preserve independently testable increments.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel once dependencies are satisfied and the work does not touch the same files.
- **[Story]**: Uses `US1` through `US3` for traceability.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare the current production core for referral-specific configuration and delivery.

- [X] T001 Update referral-related environment documentation and rollout notes in `D:\APP\Cercle1000\.env.example` and `D:\APP\Cercle1000\README.md`
- [X] T002 [P] Add referral feature route placeholders and navigation destinations in `D:\APP\Cercle1000\components\navigation\member-nav.tsx` and `D:\APP\Cercle1000\components\admin\admin-nav.tsx`
- [X] T003 [P] Add referral feature folders and shared module exports in `D:\APP\Cercle1000\lib\referrals\`, `D:\APP\Cercle1000\components\member\referrals\`, and `D:\APP\Cercle1000\components\admin\referrals\`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared persistence and referral domain foundations before story work begins.

**CRITICAL**: No user story work starts before this phase is complete.

- [X] T004 Expand referral persistence models, enums, and relations in `D:\APP\Cercle1000\prisma\schema.prisma`
- [X] T005 Create referral migration and seeded pilot scenarios in `D:\APP\Cercle1000\prisma\migrations\` and `D:\APP\Cercle1000\prisma\seed.ts`
- [X] T006 [P] Add referral environment validation and shared program constants in `D:\APP\Cercle1000\lib\env.ts` and `D:\APP\Cercle1000\lib\referrals\constants.ts`
- [X] T007 [P] Implement referral repositories for profiles, attributions, rules, rewards, and adjustments in `D:\APP\Cercle1000\lib\referrals\referral-repository.ts` and `D:\APP\Cercle1000\lib\referrals\rule-repository.ts`
- [X] T008 [P] Implement referral validation, audit logging, and status mapping utilities in `D:\APP\Cercle1000\lib\validation\referrals.ts`, `D:\APP\Cercle1000\lib\referrals\audit-service.ts`, and `D:\APP\Cercle1000\lib\referrals\status.ts`
- [X] T009 [P] Wire payment-confirmation hooks for referral qualification in `D:\APP\Cercle1000\lib\billing\webhook-handler.ts` and `D:\APP\Cercle1000\lib\billing\transaction-service.ts`

**Checkpoint**: Referral foundations are ready for story implementation.

---

## Phase 3: User Story 1 - Refer a new paying member (Priority: P1) MVP

**Goal**: Capture referral attribution reliably and qualify rewards exactly once on the first eligible paid conversion.

**Independent Test**: A member shares a referral link, a new visitor signs up from that link, completes a first eligible purchase, and one qualified referral plus the correct reward outcomes are recorded.

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement referral profile and attribution services in `D:\APP\Cercle1000\lib\referrals\referral-profile-service.ts` and `D:\APP\Cercle1000\lib\referrals\attribution-service.ts`
- [X] T011 [P] [US1] Implement qualification, reward snapshot, and reversal services in `D:\APP\Cercle1000\lib\referrals\qualification-service.ts` and `D:\APP\Cercle1000\lib\referrals\reward-service.ts`
- [X] T012 [US1] Add referral resolution and attribution APIs in `D:\APP\Cercle1000\app\api\referrals\resolve\route.ts` and `D:\APP\Cercle1000\app\api\referrals\attributions\route.ts`
- [X] T013 [US1] Persist referral capture through signup in `D:\APP\Cercle1000\app\(public)\signup\page.tsx` and `D:\APP\Cercle1000\app\api\auth\register\route.ts`
- [X] T014 [US1] Qualify referrals from first paid conversion in `D:\APP\Cercle1000\app\api\checkout\sessions\route.ts`, `D:\APP\Cercle1000\app\api\payments\webhooks\provider\route.ts`, and `D:\APP\Cercle1000\lib\notifications\service.ts`

**Checkpoint**: User Story 1 delivers a working referral acquisition and qualification loop.

---

## Phase 4: User Story 2 - Track referral progress and rewards (Priority: P2)

**Goal**: Give members a dedicated referral dashboard with share links, referral pipeline visibility, and reward history.

**Independent Test**: A signed-in member can open the referral page and understand current invites, pending referrals, qualified referrals, and reward outcomes without admin help.

### Implementation for User Story 2

- [X] T015 [P] [US2] Implement member referral dashboard and share-link services in `D:\APP\Cercle1000\lib\referrals\dashboard-service.ts` and `D:\APP\Cercle1000\lib\referrals\share-service.ts`
- [X] T016 [P] [US2] Build member referral summary, activity, and reward history components in `D:\APP\Cercle1000\components\member\referrals\referral-summary.tsx`, `D:\APP\Cercle1000\components\member\referrals\referral-activity-list.tsx`, and `D:\APP\Cercle1000\components\member\referrals\reward-history.tsx`
- [X] T017 [US2] Add the signed-in member referral API in `D:\APP\Cercle1000\app\api\me\referrals\route.ts`
- [X] T018 [US2] Build the member referral dashboard page in `D:\APP\Cercle1000\app\(member)\referrals\page.tsx`
- [X] T019 [US2] Surface referral status and reward context in `D:\APP\Cercle1000\app\(member)\dashboard\page.tsx` and `D:\APP\Cercle1000\components\member\dashboard\billing-summary.tsx`

**Checkpoint**: User Story 2 makes referral progress and rewards visible to members on their own.

---

## Phase 5: User Story 3 - Operate and govern the program from admin (Priority: P2)

**Goal**: Let administrators manage reward rules, monitor referral performance, and resolve exceptions with auditable adjustments.

**Independent Test**: An administrator can update a referral rule, review filtered referral activity, and apply a reasoned manual adjustment that becomes visible in reporting and member history.

### Implementation for User Story 3

- [X] T020 [P] [US3] Implement referral rule administration and reporting services in `D:\APP\Cercle1000\lib\referrals\rule-admin-service.ts` and `D:\APP\Cercle1000\lib\referrals\reporting-service.ts`
- [X] T021 [P] [US3] Implement manual adjustment and audit replay services in `D:\APP\Cercle1000\lib\referrals\adjustment-service.ts` and `D:\APP\Cercle1000\lib\referrals\audit-service.ts`
- [X] T022 [US3] Add admin referral rule APIs in `D:\APP\Cercle1000\app\api\admin\referral-rules\route.ts` and `D:\APP\Cercle1000\app\api\admin\referral-rules\[ruleId]\route.ts`
- [X] T023 [US3] Add admin referral reporting and adjustment APIs in `D:\APP\Cercle1000\app\api\admin\referrals\route.ts` and `D:\APP\Cercle1000\app\api\admin\referrals\[referralId]\adjustments\route.ts`
- [X] T024 [US3] Build admin referral operations UI in `D:\APP\Cercle1000\app\(admin)\admin\referrals\page.tsx`, `D:\APP\Cercle1000\components\admin\referrals\referral-rule-form.tsx`, and `D:\APP\Cercle1000\components\admin\referrals\referral-report-table.tsx`
- [X] T025 [US3] Add referral performance metrics to the admin overview in `D:\APP\Cercle1000\lib\admin\metrics-service.ts` and `D:\APP\Cercle1000\app\(admin)\admin\analytics\page.tsx`

**Checkpoint**: User Story 3 gives operations a self-service way to govern the referral program.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finalize operational readiness across all referral stories.

- [X] T026 [P] Refine seeded referral pilot cases and member-facing copy in `D:\APP\Cercle1000\prisma\seed.ts` and `D:\APP\Cercle1000\app\(member)\referrals\page.tsx`
- [X] T027 [P] Harden referral milestone notifications and adjustment messaging in `D:\APP\Cercle1000\lib\notifications\service.ts` and `D:\APP\Cercle1000\lib\referrals\adjustment-service.ts`
- [X] T028 Run referral validation and update release guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\003-referral-program\quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup depends on nothing.
- Foundational depends on Setup and blocks all user stories.
- US1 begins after Foundational and is the MVP release slice.
- US2 begins after Foundational and depends on US1 referral records existing for meaningful member visibility.
- US3 begins after Foundational and benefits from US1 qualification plus US2 member-facing status language.
- Polish depends on all desired user stories being complete.

### User Story Dependencies

- **US1**: First delivery slice after the shared referral foundation.
- **US2**: Depends practically on US1 because the dashboard needs real attribution and reward data.
- **US3**: Depends practically on US1 and complements US2 with admin governance and exception handling.

### Parallel Opportunities

- `T002` and `T003` can run in parallel after `T001`.
- `T006` through `T009` can run in parallel after `T004` and `T005`.
- `T010` and `T011` can run in parallel inside US1.
- `T015` and `T016` can run in parallel inside US2.
- `T020` and `T021` can run in parallel inside US3.
- `T026` and `T027` can run in parallel during polish.

## Parallel Example: User Story 1

```text
T010 Implement referral profile and attribution services
T011 Implement qualification, reward snapshot, and reversal services
```

## Parallel Example: User Story 3

```text
T020 Implement referral rule administration and reporting services
T021 Implement manual adjustment and audit replay services
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate the referral acquisition loop before expanding the feature

### Incremental Delivery

1. Deliver referral capture and qualification
2. Add member referral visibility
3. Add admin governance and adjustments
4. Finish polish and release validation

### Parallel Team Strategy

1. One contributor handles schema, repositories, and payment qualification hooks
2. One contributor handles member dashboard and share UX after the schema is stable
3. One contributor handles admin rule management and reporting after shared referral services land

## Notes

- All tasks follow the required checklist format with exact file paths.
- The suggested MVP scope is Phase 3 only after Setup and Foundational are complete.
- The task list keeps the referral loop, member visibility, and admin governance independently demonstrable.
