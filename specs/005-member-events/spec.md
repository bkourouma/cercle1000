# Feature Specification: Member Events and Attendance

**Feature Branch**: `[005-member-events]`  
**Created**: 2026-03-20  
**Status**: Draft  
**Input**: User description: "Build a member events and attendance system with an event catalog, event detail pages, RSVP and attendance tracking, premium-only registration enforcement, admin event operations, and post-event replay availability."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover and register for relevant events (Priority: P1)

A signed-in member browses the events catalog, opens an event detail page,
understands the access conditions, and registers successfully if eligible.

**Why this priority**: This is the smallest valuable release slice because it
turns existing event data and premium entitlements into an actionable member
journey that supports engagement and monetization.

**Independent Test**: Sign in as a free or premium member, open the event
catalog, inspect an event detail page, and complete or be denied registration
based on the event access policy and remaining capacity.

**Acceptance Scenarios**:

1. **Given** a signed-in member opens the event catalog, **When** the page
   loads, **Then** the member sees upcoming events with type, schedule,
   location, access level, and capacity state.
2. **Given** a member opens an event detail page, **When** the event is still
   open for registration, **Then** the member sees the agenda, speakers,
   eligibility, and a clear registration action.
3. **Given** an eligible member requests registration for an open event,
   **When** capacity is available, **Then** the member receives a confirmed
   registration state that persists after refresh.
4. **Given** an ineligible member attempts to register for a gated event,
   **When** access is checked, **Then** the member sees a clear reason and the
   platform does not create a confirmed registration.

---

### User Story 2 - Manage attendance, waitlist, and replay access (Priority: P2)

A member follows their registration status, understands whether they are
confirmed or waitlisted, and accesses replay information after the event when
eligible.

**Why this priority**: After registration works, members need dependable
attendance feedback and post-event value. This improves retention and makes paid
or premium events feel complete.

**Independent Test**: Register members against an event with limited capacity,
confirm waitlist behavior, mark attendance outcomes, and verify replay access is
visible only to the right members after the event closes.

**Acceptance Scenarios**:

1. **Given** an event reaches capacity, **When** another eligible member tries
   to register, **Then** the member is placed on a waitlist with a clear status.
2. **Given** a confirmed registration is cancelled or released, **When** the
   next waitlisted member becomes eligible, **Then** the member can be promoted
   to confirmed status with an updated notification state.
3. **Given** an event has ended and a replay is available, **When** an eligible
   registered member checks the event, **Then** the replay link and attendance
   outcome are visible from the member experience.

---

### User Story 3 - Operate events without developer support (Priority: P2)

An administrator manages event capacity, attendee states, waitlist promotions,
attendance tracking, and replay publication from the back office.

**Why this priority**: A live events program becomes operationally fragile if
the team cannot adjust capacity, attendance, or replay access without code
changes. This story preserves admin-managed growth and trust.

**Independent Test**: Sign in as an administrator, update event operational
fields, review attendee lists, mark attendance, promote one waitlisted member,
publish a replay link, and confirm the member-facing experience updates.

**Acceptance Scenarios**:

1. **Given** an administrator opens the event operations area, **When** they
   inspect an event, **Then** they can see confirmed attendees, waitlisted
   members, remaining capacity, and replay status.
2. **Given** an administrator changes attendee or waitlist status, **When** the
   action is saved, **Then** the event roster, capacity counts, and member state
   update consistently.
3. **Given** an administrator publishes a replay for a completed event,
   **When** the replay becomes available, **Then** eligible members can find it
   and administrators can still audit who was confirmed or attended.

### Edge Cases

- A member attempts to register twice for the same event from different screens.
- An event sells out while two members submit a registration request nearly at
  the same time.
- A premium event is opened by a free member who later upgrades before the event
  starts.
- An administrator reduces capacity after registrations already exceed the new
  limit.
- A replay is published for an event that was cancelled or never marked as
  completed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a member event catalog that lists upcoming
  events with schedule, format, access level, and registration state.
- **FR-002**: The system MUST provide an event detail view with operationally
  useful information including agenda, speakers, location, access conditions,
  and replay status when relevant.
- **FR-003**: Eligible members MUST be able to request registration for an open
  event.
- **FR-004**: The system MUST prevent duplicate confirmed registrations for the
  same member and event.
- **FR-005**: The system MUST enforce event access policies for free, premium,
  and administrator roles before confirming registration.
- **FR-006**: The system MUST enforce event capacity and place additional
  eligible members on a waitlist when the event is full.
- **FR-007**: The system MUST persist attendee states including confirmed,
  waitlisted, cancelled, and attended outcomes.
- **FR-008**: Members MUST be able to see their registration status for each
  event from the member experience.
- **FR-009**: The system MUST support administrator-driven promotion from
  waitlist to confirmed registration when space becomes available.
- **FR-010**: Administrators MUST be able to adjust event operations including
  capacity, registration availability, attendee states, and replay publication
  without code changes.
- **FR-011**: The system MUST record attendance outcomes for confirmed event
  participants.
- **FR-012**: The system MUST expose replay access only when a replay is
  available and the member satisfies the event’s access conditions.
- **FR-013**: The system MUST provide traceable operational history or status
  context for roster and attendance changes that affect member access.
- **FR-014**: Members MUST receive clear in-app notification updates for key
  event changes such as confirmation, waitlist promotion, cancellation, or
  replay availability.
- **FR-015**: The primary member event journeys MUST remain usable on mobile
  screens without requiring desktop-only interactions.

### Key Entities *(include if feature involves data)*

- **Event Listing**: A member-facing summary of an event with timing, format,
  access scope, availability, and current registration status.
- **Event Registration**: A member’s participation record for a specific event,
  including eligibility outcome, status, attendance outcome, and timestamps.
- **Waitlist Position**: A managed ordering or promotion state for members who
  requested registration after capacity was reached.
- **Attendance Record**: An administrator-managed confirmation of whether a
  registered member attended, missed, or was excused from the event.
- **Replay Access Record**: The event state that determines whether a replay is
  available and which eligible members can view it.

## Assumptions & Scope Boundaries

- The MVP works within the current web platform and reuses existing member,
  premium, event, and notification capabilities rather than introducing a new
  ticketing product.
- Registration, waitlist, and attendance are managed inside the platform; no
  external calendar sync or QR check-in is included in this phase.
- Replay access covers link visibility and member eligibility, not full video
  hosting or analytics beyond basic operational availability.
- Payment collection for paid access remains handled through existing premium
  membership or offer flows rather than one-off event checkout in this release.
- Automated reminders, speaker self-service, and hybrid room logistics remain
  out of scope for this phase.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 90% of pilot members can find a relevant event and understand
  whether they can register in under 90 seconds on mobile.
- **SC-002**: 95% of eligible event registration requests result in the correct
  confirmed or waitlisted status on the first attempt.
- **SC-003**: 95% of key event state changes for members are reflected in the
  member experience within 1 minute of the admin action.
- **SC-004**: Administrators can update roster state, attendance, or replay
  availability for an event in under 5 minutes without developer help.
- **SC-005**: At least 80% of pilot replay-eligible members can access the
  replay link for a completed event on their first attempt.
