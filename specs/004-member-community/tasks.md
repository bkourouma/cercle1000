# Tasks: Member Community

**Input**: Design documents from `/specs/004-member-community/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: This feature benefits from validation, but the specification does not require a separate TDD-first test phase, so tasks focus on executable implementation increments plus release validation.

**Organization**: Tasks are grouped by user story to preserve independently testable increments.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel once dependencies are satisfied and the work does not touch the same files.
- **[Story]**: Uses `US1` through `US3` for traceability.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare the current production core for community-specific configuration and navigation.

- [X] T001 Update community-related rollout notes and local usage guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\004-member-community\quickstart.md`
- [X] T002 [P] Add community destinations to the member and admin navigation in `D:\APP\Cercle1000\components\navigation\member-nav.tsx` and `D:\APP\Cercle1000\components\admin\admin-nav.tsx`
- [X] T003 [P] Add community feature folders and shared exports in `D:\APP\Cercle1000\lib\community\`, `D:\APP\Cercle1000\components\member\community\`, and `D:\APP\Cercle1000\components\admin\community\`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared community persistence, moderation, and notification foundations before story work begins.

**CRITICAL**: No user story work starts before this phase is complete.

- [X] T004 Expand community persistence models, enums, and relations in `D:\APP\Cercle1000\prisma\schema.prisma`
- [X] T005 Create the community migration and seeded pilot discussions in `D:\APP\Cercle1000\prisma\migrations\` and `D:\APP\Cercle1000\prisma\seed.ts`
- [X] T006 [P] Add community validation schemas and shared status helpers in `D:\APP\Cercle1000\lib\validation\community.ts` and `D:\APP\Cercle1000\lib\community\status.ts`
- [X] T007 [P] Implement repositories for topics, posts, replies, moderation actions, and feed queries in `D:\APP\Cercle1000\lib\community\community-repository.ts` and `D:\APP\Cercle1000\lib\community\moderation-repository.ts`
- [X] T008 [P] Implement community notification helpers and mention parsing utilities in `D:\APP\Cercle1000\lib\community\notification-service.ts` and `D:\APP\Cercle1000\lib\community\mention-service.ts`
- [X] T009 [P] Implement moderation audit logging and shared metrics helpers in `D:\APP\Cercle1000\lib\community\audit-service.ts` and `D:\APP\Cercle1000\lib\community\metrics-service.ts`

**Checkpoint**: Community foundations are ready for story implementation.

---

## Phase 3: User Story 1 - Join the discussion feed and participate (Priority: P1) MVP

**Goal**: Deliver a real community feed where members can read, post, and reply to discussions.

**Independent Test**: A signed-in member opens the feed, publishes a tagged post, replies to a discussion, and sees persisted activity after refresh.

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement community feed, post creation, and reply services in `D:\APP\Cercle1000\lib\community\feed-service.ts` and `D:\APP\Cercle1000\lib\community\posting-service.ts`
- [X] T011 [P] [US1] Build member community feed, post composer, and reply list components in `D:\APP\Cercle1000\components\member\community\community-feed.tsx`, `D:\APP\Cercle1000\components\member\community\post-composer.tsx`, and `D:\APP\Cercle1000\components\member\community\reply-thread.tsx`
- [X] T012 [US1] Add member community feed and posting APIs in `D:\APP\Cercle1000\app\api\community\feed\route.ts`, `D:\APP\Cercle1000\app\api\community\posts\route.ts`, and `D:\APP\Cercle1000\app\api\community\posts\[postId]\replies\route.ts`
- [X] T013 [US1] Build the member community page in `D:\APP\Cercle1000\app\(member)\communaute\page.tsx`
- [X] T014 [US1] Surface recent community highlights in `D:\APP\Cercle1000\app\(member)\dashboard\page.tsx` and `D:\APP\Cercle1000\components\member\dashboard\notification-panel.tsx`

**Checkpoint**: User Story 1 delivers a working community participation loop.

---

## Phase 4: User Story 2 - Follow relevant topics and notifications (Priority: P2)

**Goal**: Let members filter the feed by topic and receive reply or mention notifications with useful context.

**Independent Test**: A member filters conversations by topic, receives a reply or mention notification, and returns to the right discussion from that notification.

### Implementation for User Story 2

- [X] T015 [P] [US2] Implement topic filtering, notification delivery, and mention targeting services in `D:\APP\Cercle1000\lib\community\topic-service.ts`, `D:\APP\Cercle1000\lib\community\notification-service.ts`, and `D:\APP\Cercle1000\lib\community\mention-service.ts`
- [X] T016 [P] [US2] Build topic filter and community notification components in `D:\APP\Cercle1000\components\member\community\topic-filter.tsx` and `D:\APP\Cercle1000\components\member\community\community-notification-list.tsx`
- [X] T017 [US2] Add topic-aware and notification APIs in `D:\APP\Cercle1000\app\api\community\feed\route.ts` and `D:\APP\Cercle1000\app\api\me\community-notifications\route.ts`
- [X] T018 [US2] Extend the member community page with topic filtering and notification context in `D:\APP\Cercle1000\app\(member)\communaute\page.tsx`
- [X] T019 [US2] Surface community notifications in `D:\APP\Cercle1000\app\(member)\notifications\page.tsx` and `D:\APP\Cercle1000\lib\notifications\service.ts`

**Checkpoint**: User Story 2 makes community activity relevant and re-engaging.

---

## Phase 5: User Story 3 - Moderate and steer community health from admin (Priority: P2)

**Goal**: Give administrators the tools to review, hide, restore, and understand community activity without developer help.

**Independent Test**: An administrator can hide or restore a post or reply with a reason, then confirm community visibility and metrics update correctly.

### Implementation for User Story 3

- [X] T020 [P] [US3] Implement moderation workflow and admin reporting services in `D:\APP\Cercle1000\lib\community\moderation-service.ts` and `D:\APP\Cercle1000\lib\community\admin-reporting-service.ts`
- [X] T021 [P] [US3] Build admin moderation queue and community metrics components in `D:\APP\Cercle1000\components\admin\community\moderation-queue.tsx` and `D:\APP\Cercle1000\components\admin\community\community-metrics.tsx`
- [X] T022 [US3] Add admin moderation and reporting APIs in `D:\APP\Cercle1000\app\api\admin\community\moderation\route.ts` and `D:\APP\Cercle1000\app\api\admin\community\moderation\[targetType]\[targetId]\route.ts`
- [X] T023 [US3] Build the admin community operations page in `D:\APP\Cercle1000\app\(admin)\admin\community\page.tsx`
- [X] T024 [US3] Extend admin analytics with community health metrics in `D:\APP\Cercle1000\lib\admin\metrics-service.ts` and `D:\APP\Cercle1000\app\(admin)\admin\analytics\page.tsx`

**Checkpoint**: User Story 3 gives operations safe, self-service community control.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finalize operational readiness across all community stories.

- [X] T025 [P] Refine seeded community examples, topic labels, and member-facing copy in `D:\APP\Cercle1000\prisma\seed.ts` and `D:\APP\Cercle1000\app\(member)\communaute\page.tsx`
- [X] T026 [P] Harden community notification summaries and moderation audit messages in `D:\APP\Cercle1000\lib\notifications\service.ts` and `D:\APP\Cercle1000\lib\community\audit-service.ts`
- [X] T027 Run community validation and update release guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\004-member-community\quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup depends on nothing.
- Foundational depends on Setup and blocks all user stories.
- US1 begins after Foundational and is the MVP release slice.
- US2 begins after Foundational and depends practically on real posts and replies from US1.
- US3 begins after Foundational and depends practically on real community items from US1.
- Polish depends on all desired user stories being complete.

### User Story Dependencies

- **US1**: First delivery slice after the shared community foundation.
- **US2**: Depends practically on US1 because filtering and notifications need real conversations.
- **US3**: Depends practically on US1 and complements US2 with admin control and visibility.

### Parallel Opportunities

- `T002` and `T003` can run in parallel after `T001`.
- `T006` through `T009` can run in parallel after `T004` and `T005`.
- `T010` and `T011` can run in parallel inside US1.
- `T015` and `T016` can run in parallel inside US2.
- `T020` and `T021` can run in parallel inside US3.
- `T025` and `T026` can run in parallel during polish.

## Parallel Example: User Story 1

```text
T010 Implement community feed, post creation, and reply services
T011 Build member community feed, post composer, and reply list components
```

## Parallel Example: User Story 3

```text
T020 Implement moderation workflow and admin reporting services
T021 Build admin moderation queue and community metrics components
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate the community participation loop before expanding the feature

### Incremental Delivery

1. Deliver the discussion feed with posts and replies
2. Add topic relevance and community notifications
3. Add admin moderation and metrics
4. Finish polish and release validation

### Parallel Team Strategy

1. One contributor handles schema, repositories, and posting services
2. One contributor handles member feed, filters, and notification surfaces
3. One contributor handles moderation workflows and admin reporting after the community records are stable

## Notes

- All tasks follow the required checklist format with exact file paths.
- The suggested MVP scope is Phase 3 only after Setup and Foundational are complete.
- The task list keeps participation, relevance, and admin moderation independently demonstrable.
