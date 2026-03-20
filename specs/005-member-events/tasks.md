# Tasks: Member Events and Attendance

**Input**: Design documents from `/specs/005-member-events/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: This feature benefits from validation, but the specification does not require a separate TDD-first test phase, so tasks focus on executable implementation increments plus release validation.

**Organization**: Tasks are grouped by user story to preserve independently testable increments.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel once dependencies are satisfied and the work does not touch the same files.
- **[Story]**: Uses `US1` through `US3` for traceability.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare the current production core for event-specific member and admin surfaces.

- [X] T001 Update event-related rollout notes and local usage guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\005-member-events\quickstart.md`
- [X] T002 [P] Align member and admin event navigation plus route copy in `D:\APP\Cercle1000\components\navigation\member-nav.tsx` and `D:\APP\Cercle1000\components\admin\admin-nav.tsx`
- [X] T003 [P] Add event feature folders and shared exports in `D:\APP\Cercle1000\lib\events\`, `D:\APP\Cercle1000\components\member\events\`, and `D:\APP\Cercle1000\components\admin\events\`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared event persistence, validation, notification, and roster foundations before story work begins.

**CRITICAL**: No user story work starts before this phase is complete.

- [X] T004 Expand event persistence models, enums, and relations in `D:\APP\Cercle1000\prisma\schema.prisma`
- [X] T005 Create the event operations migration and seeded member/admin event scenarios in `D:\APP\Cercle1000\prisma\migrations\` and `D:\APP\Cercle1000\prisma\seed.ts`
- [X] T006 [P] Add event validation schemas and shared status helpers in `D:\APP\Cercle1000\lib\validation\events.ts` and `D:\APP\Cercle1000\lib\events\status.ts`
- [X] T007 [P] Extend event registration and admin services for richer event state in `D:\APP\Cercle1000\lib\events\registration-service.ts` and `D:\APP\Cercle1000\lib\events\event-admin-service.ts`
- [X] T008 [P] Implement event notification helpers and roster audit support in `D:\APP\Cercle1000\lib\events\notification-service.ts` and `D:\APP\Cercle1000\lib\events\audit-service.ts`
- [X] T009 [P] Implement shared event detail and roster query services in `D:\APP\Cercle1000\lib\events\event-detail-service.ts` and `D:\APP\Cercle1000\lib\events\roster-service.ts`

**Checkpoint**: Event foundations are ready for story implementation.

---

## Phase 3: User Story 1 - Discover and register for relevant events (Priority: P1) MVP

**Goal**: Deliver a real member event catalog and detail experience with eligibility-aware registration.

**Independent Test**: A signed-in member opens the event catalog, reviews an event detail page, and registers successfully or receives a clear denial based on access and capacity.

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement member event catalog, detail, and registration services in `D:\APP\Cercle1000\lib\events\registration-service.ts` and `D:\APP\Cercle1000\lib\events\event-detail-service.ts`
- [X] T011 [P] [US1] Build member event catalog, event detail, and registration panel components in `D:\APP\Cercle1000\components\member\events\event-catalog.tsx`, `D:\APP\Cercle1000\components\member\events\event-detail.tsx`, and `D:\APP\Cercle1000\components\member\events\registration-panel.tsx`
- [X] T012 [US1] Add member event catalog, detail, and registration APIs in `D:\APP\Cercle1000\app\api\events\route.ts`, `D:\APP\Cercle1000\app\api\events\[eventId]\route.ts`, and `D:\APP\Cercle1000\app\api\events\[eventId]\registrations\route.ts`
- [X] T013 [US1] Build the member event catalog and detail pages in `D:\APP\Cercle1000\app\(member)\evenements-membre\page.tsx` and `D:\APP\Cercle1000\app\(member)\evenements-membre\[eventSlug]\page.tsx`
- [X] T014 [US1] Surface upcoming registration state in `D:\APP\Cercle1000\app\(member)\dashboard\page.tsx` and `D:\APP\Cercle1000\lib\notifications\service.ts`

**Checkpoint**: User Story 1 delivers a working member event registration loop.

---

## Phase 4: User Story 2 - Manage attendance, waitlist, and replay access (Priority: P2)

**Goal**: Let members follow waitlist outcomes, attendance state, and replay availability without confusion.

**Independent Test**: A member is waitlisted for a full event, later promoted or updated, and sees replay access only when eligible after the event ends.

### Implementation for User Story 2

- [X] T015 [P] [US2] Implement waitlist, attendance, and replay access services in `D:\APP\Cercle1000\lib\events\waitlist-service.ts` and `D:\APP\Cercle1000\lib\events\replay-service.ts`
- [X] T016 [P] [US2] Build member waitlist, attendance, and replay components in `D:\APP\Cercle1000\components\member\events\event-status-timeline.tsx` and `D:\APP\Cercle1000\components\member\events\replay-access-card.tsx`
- [X] T017 [US2] Add waitlist-aware and replay-aware APIs in `D:\APP\Cercle1000\app\api\events\[eventId]\route.ts` and `D:\APP\Cercle1000\app\api\me\events\route.ts`
- [X] T018 [US2] Extend the member event detail and notifications surfaces in `D:\APP\Cercle1000\app\(member)\evenements-membre\[eventSlug]\page.tsx` and `D:\APP\Cercle1000\app\(member)\notifications\page.tsx`
- [X] T019 [US2] Surface event status-change messaging in `D:\APP\Cercle1000\lib\events\notification-service.ts` and `D:\APP\Cercle1000\lib\notifications\service.ts`

**Checkpoint**: User Story 2 makes event participation and follow-up understandable.

---

## Phase 5: User Story 3 - Operate events without developer support (Priority: P2)

**Goal**: Give administrators self-service control over capacity, roster state, attendance, and replay publication.

**Independent Test**: An administrator updates event operations, adjusts one registration or waitlist state, records attendance, publishes a replay, and sees member-facing state update correctly.

### Implementation for User Story 3

- [X] T020 [P] [US3] Implement admin event operations, roster updates, and attendance workflows in `D:\APP\Cercle1000\lib\events\event-admin-service.ts` and `D:\APP\Cercle1000\lib\events\roster-service.ts`
- [X] T021 [P] [US3] Build admin roster and event operations components in `D:\APP\Cercle1000\components\admin\events\roster-table.tsx` and `D:\APP\Cercle1000\components\admin\events\event-operations-form.tsx`
- [X] T022 [US3] Add admin event operations and roster APIs in `D:\APP\Cercle1000\app\api\admin\events\route.ts`, `D:\APP\Cercle1000\app\api\admin\events\[eventId]\route.ts`, and `D:\APP\Cercle1000\app\api\admin\events\[eventId]\registrations\[registrationId]\route.ts`
- [X] T023 [US3] Build the admin event operations pages in `D:\APP\Cercle1000\app\(admin)\admin\events\page.tsx` and `D:\APP\Cercle1000\app\(admin)\admin\events\[eventSlug]\page.tsx`
- [X] T024 [US3] Extend admin analytics and activity with event health metrics in `D:\APP\Cercle1000\lib\admin\metrics-service.ts` and `D:\APP\Cercle1000\lib\admin\activity-service.ts`

**Checkpoint**: User Story 3 gives operations reliable control over the events program.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finalize operational readiness across all event stories.

- [X] T025 [P] Refine seeded event examples, replay copy, and member-facing messaging in `D:\APP\Cercle1000\prisma\seed.ts` and `D:\APP\Cercle1000\app\(member)\evenements-membre\page.tsx`
- [X] T026 [P] Harden event notifications and roster audit summaries in `D:\APP\Cercle1000\lib\events\notification-service.ts` and `D:\APP\Cercle1000\lib\events\audit-service.ts`
- [X] T027 Run event validation and update release guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\005-member-events\quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup depends on nothing.
- Foundational depends on Setup and blocks all user stories.
- US1 begins after Foundational and is the MVP release slice.
- US2 begins after Foundational and depends practically on real registration data from US1.
- US3 begins after Foundational and depends practically on real event and registration state from US1 and US2.
- Polish depends on all desired user stories being complete.

### User Story Dependencies

- **US1**: First delivery slice after the shared event foundation.
- **US2**: Depends practically on US1 because waitlist, attendance, and replay states need real member event registrations.
- **US3**: Depends practically on US1 and complements US2 with admin roster and replay operations.

### Parallel Opportunities

- `T002` and `T003` can run in parallel after `T001`.
- `T006` through `T009` can run in parallel after `T004` and `T005`.
- `T010` and `T011` can run in parallel inside US1.
- `T015` and `T016` can run in parallel inside US2.
- `T020` and `T021` can run in parallel inside US3.
- `T025` and `T026` can run in parallel during polish.

## Parallel Example: User Story 1

```text
T010 Implement member event catalog, detail, and registration services
T011 Build member event catalog, event detail, and registration panel components
```

## Parallel Example: User Story 3

```text
T020 Implement admin event operations, roster updates, and attendance workflows
T021 Build admin roster and event operations components
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate the member registration loop before expanding the feature

### Incremental Delivery

1. Deliver member event discovery and registration
2. Add waitlist, attendance, and replay visibility
3. Add admin event operations and reporting
4. Finish polish and release validation

### Parallel Team Strategy

1. One contributor handles schema, service, and registration logic
2. One contributor handles member event catalog, detail, and replay surfaces
3. One contributor handles admin roster and attendance operations after the shared event records are stable

## Notes

- All tasks follow the required checklist format with exact file paths.
- The suggested MVP scope is Phase 3 only after Setup and Foundational are complete.
- The task list keeps registration, member follow-up, and admin operations independently demonstrable.
