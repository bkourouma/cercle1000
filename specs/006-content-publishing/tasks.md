# Tasks: Content Publishing and SEO Operations

**Input**: Design documents from `/specs/006-content-publishing/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml`

**Tests**: This feature benefits from validation, but the specification does not require a separate TDD-first test phase, so tasks focus on executable implementation increments plus release validation.

**Organization**: Tasks are grouped by user story to preserve independently testable increments.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel once dependencies are satisfied and the work does not touch the same files.
- **[Story]**: Uses `US1` through `US3` for traceability.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare the current production core for publishing-specific admin and public surfaces.

- [ ] T001 Update publishing rollout notes and local usage guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\006-content-publishing\quickstart.md`
- [ ] T002 [P] Align admin navigation and public route copy for publishing in `D:\APP\Cercle1000\components\navigation\member-nav.tsx`, `D:\APP\Cercle1000\components\admin\admin-nav.tsx`, and `D:\APP\Cercle1000\app\(public)\page.tsx`
- [ ] T003 [P] Add publishing feature folders and shared exports in `D:\APP\Cercle1000\lib\content\`, `D:\APP\Cercle1000\components\admin\content\`, and `D:\APP\Cercle1000\components\public\content\`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared publishing persistence, validation, scheduling, and SEO foundations before story work begins.

**CRITICAL**: No user story work starts before this phase is complete.

- [ ] T004 Expand publishing persistence models, scheduling fields, and SEO relations in `D:\APP\Cercle1000\prisma\schema.prisma`
- [ ] T005 Create the publishing migration and seeded content scenarios in `D:\APP\Cercle1000\prisma\migrations\` and `D:\APP\Cercle1000\prisma\seed.ts`
- [ ] T006 [P] Add publishing validation schemas and content status helpers in `D:\APP\Cercle1000\lib\validation\content.ts` and `D:\APP\Cercle1000\lib\content\status.ts`
- [ ] T007 [P] Extend admin content and blog services for schedules, placements, and editorial state in `D:\APP\Cercle1000\lib\content\admin-content-service.ts` and `D:\APP\Cercle1000\lib\content\blog-service.ts`
- [ ] T008 [P] Implement shared publishing and SEO evaluation services in `D:\APP\Cercle1000\lib\content\publishing-service.ts` and `D:\APP\Cercle1000\lib\content\seo-service.ts`
- [ ] T009 [P] Add admin and public publishing API foundations in `D:\APP\Cercle1000\app\api\admin\content\route.ts`, `D:\APP\Cercle1000\app\api\admin\blog\route.ts`, and `D:\APP\Cercle1000\app\api\blog\route.ts`

**Checkpoint**: Publishing foundations are ready for story implementation.

---

## Phase 3: User Story 1 - Publish landing and featured content without code changes (Priority: P1) MVP

**Goal**: Give administrators control over homepage sections, campaign blocks, and featured promotions.

**Independent Test**: An administrator updates a landing section and a featured block, publishes them, and confirms the public page reflects the change without a deploy.

### Implementation for User Story 1

- [ ] T010 [P] [US1] Implement landing section and featured placement services in `D:\APP\Cercle1000\lib\content\admin-content-service.ts` and `D:\APP\Cercle1000\lib\content\publishing-service.ts`
- [ ] T011 [P] [US1] Build admin landing and featured block components in `D:\APP\Cercle1000\components\admin\content\content-entry-form.tsx`, `D:\APP\Cercle1000\components\admin\content\featured-placement-form.tsx`, and `D:\APP\Cercle1000\components\admin\content\publishing-table.tsx`
- [ ] T012 [US1] Add landing and featured management APIs in `D:\APP\Cercle1000\app\api\admin\content\route.ts` and `D:\APP\Cercle1000\app\api\admin\content\[contentId]\route.ts`
- [ ] T013 [US1] Build the admin content operations surface in `D:\APP\Cercle1000\app\(admin)\admin\content\page.tsx`
- [ ] T014 [US1] Render published landing and featured content on public pages in `D:\APP\Cercle1000\app\(public)\page.tsx`, `D:\APP\Cercle1000\app\(public)\program\page.tsx`, and `D:\APP\Cercle1000\app\(public)\offres\page.tsx`

**Checkpoint**: User Story 1 delivers a working admin-to-public publishing loop for high-value landing content.

---

## Phase 4: User Story 2 - Run a dependable blog workflow (Priority: P2)

**Goal**: Let administrators draft, schedule, publish, and archive blog content with stable public visibility.

**Independent Test**: An administrator creates a draft article with SEO fields, schedules it, then confirms the public blog listing and detail obey the publication window.

### Implementation for User Story 2

- [ ] T015 [P] [US2] Implement editorial article and schedule services in `D:\APP\Cercle1000\lib\content\blog-service.ts` and `D:\APP\Cercle1000\lib\content\publishing-service.ts`
- [ ] T016 [P] [US2] Build admin blog editor and public article components in `D:\APP\Cercle1000\components\admin\content\blog-editor-form.tsx`, `D:\APP\Cercle1000\components\public\content\blog-list.tsx`, and `D:\APP\Cercle1000\components\public\content\blog-article.tsx`
- [ ] T017 [US2] Add blog admin and public APIs in `D:\APP\Cercle1000\app\api\admin\blog\route.ts`, `D:\APP\Cercle1000\app\api\admin\blog\[postId]\route.ts`, `D:\APP\Cercle1000\app\api\blog\route.ts`, and `D:\APP\Cercle1000\app\api\blog\[slug]\route.ts`
- [ ] T018 [US2] Build the admin blog surface and public blog routes in `D:\APP\Cercle1000\app\(admin)\admin\blog\page.tsx`, `D:\APP\Cercle1000\app\(public)\blog\page.tsx`, and `D:\APP\Cercle1000\app\(public)\blog\[slug]\page.tsx`
- [ ] T019 [US2] Surface editorial schedule and archive state messaging in `D:\APP\Cercle1000\lib\content\status.ts` and `D:\APP\Cercle1000\components\admin\content\publishing-table.tsx`

**Checkpoint**: User Story 2 makes blog publishing and scheduling reliable.

---

## Phase 5: User Story 3 - Maintain FAQs, testimonials, and SEO settings (Priority: P2)

**Goal**: Let administrators manage trust content and page metadata without developer help.

**Independent Test**: An administrator publishes a FAQ item, a testimonial, and a page SEO record, then confirms the public page and metadata update correctly.

### Implementation for User Story 3

- [ ] T020 [P] [US3] Implement trust-content and SEO profile services in `D:\APP\Cercle1000\lib\content\admin-content-service.ts` and `D:\APP\Cercle1000\lib\content\seo-service.ts`
- [ ] T021 [P] [US3] Build FAQ, testimonial, and SEO admin components in `D:\APP\Cercle1000\components\admin\content\faq-form.tsx`, `D:\APP\Cercle1000\components\admin\content\testimonial-form.tsx`, and `D:\APP\Cercle1000\components\admin\content\seo-form.tsx`
- [ ] T022 [US3] Add trust-content and SEO management APIs in `D:\APP\Cercle1000\app\api\admin\content\route.ts` and `D:\APP\Cercle1000\app\api\admin\content\[contentId]\route.ts`
- [ ] T023 [US3] Render managed FAQ and testimonial content on public routes in `D:\APP\Cercle1000\app\(public)\faq\page.tsx`, `D:\APP\Cercle1000\app\(public)\pricing\page.tsx`, and `D:\APP\Cercle1000\components\public\content\testimonial-strip.tsx`
- [ ] T024 [US3] Apply managed SEO metadata to public pages and articles in `D:\APP\Cercle1000\app\(public)\layout.tsx`, `D:\APP\Cercle1000\app\(public)\page.tsx`, and `D:\APP\Cercle1000\app\(public)\blog\[slug]\page.tsx`

**Checkpoint**: User Story 3 delivers reusable trust content and controllable metadata.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finalize publishing readiness across all content stories.

- [ ] T025 [P] Refine seeded publishing examples and public copy in `D:\APP\Cercle1000\prisma\seed.ts`, `D:\APP\Cercle1000\app\(public)\page.tsx`, and `D:\APP\Cercle1000\app\(public)\blog\page.tsx`
- [ ] T026 [P] Harden scheduling rules, featured-reference fallbacks, and SEO defaults in `D:\APP\Cercle1000\lib\content\publishing-service.ts`, `D:\APP\Cercle1000\lib\content\seo-service.ts`, and `D:\APP\Cercle1000\lib\content\status.ts`
- [ ] T027 Run publishing validation and update release guidance in `D:\APP\Cercle1000\README.md` and `D:\APP\Cercle1000\specs\006-content-publishing\quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup depends on nothing.
- Foundational depends on Setup and blocks all user stories.
- US1 begins after Foundational and is the MVP release slice.
- US2 begins after Foundational and depends practically on shared publishing and schedule evaluation from US1 foundations.
- US3 begins after Foundational and complements US1 and US2 with trust-content and metadata control.
- Polish depends on all desired user stories being complete.

### User Story Dependencies

- **US1**: First delivery slice after shared publishing foundations.
- **US2**: Depends practically on the shared publishing services from US1 foundations, but remains independently demonstrable as a blog workflow.
- **US3**: Depends practically on the same publishing and SEO foundations, while remaining independently testable through FAQ, testimonial, and metadata updates.

### Parallel Opportunities

- `T002` and `T003` can run in parallel after `T001`.
- `T006` through `T009` can run in parallel after `T004` and `T005`.
- `T010` and `T011` can run in parallel inside US1.
- `T015` and `T016` can run in parallel inside US2.
- `T020` and `T021` can run in parallel inside US3.
- `T025` and `T026` can run in parallel during polish.

## Parallel Example: User Story 1

```text
T010 Implement landing section and featured placement services
T011 Build admin landing and featured block components
```

## Parallel Example: User Story 2

```text
T015 Implement editorial article and schedule services
T016 Build admin blog editor and public article components
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate the admin-to-public landing publishing loop before expanding the feature

### Incremental Delivery

1. Deliver landing and featured publishing
2. Add blog scheduling and public editorial delivery
3. Add FAQ, testimonial, and SEO management
4. Finish polish and release validation

### Parallel Team Strategy

1. One contributor handles schema, validation, and publishing services
2. One contributor handles admin publishing surfaces
3. One contributor handles public blog, FAQ, and metadata rendering once the data contracts are stable

## Notes

- All tasks follow the required checklist format with exact file paths.
- The suggested MVP scope is Phase 3 only after Setup and Foundational are complete.
- The task list keeps landing publishing, editorial workflow, and trust-content plus SEO delivery independently demonstrable.
