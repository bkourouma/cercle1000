# Research: Member Events and Attendance

## Decision 1: Extend the existing event and registration domain instead of creating a separate events subsystem

- **Decision**: Build the feature by extending the current `Event` and
  `EventRegistration` models plus `lib/events` services already present in the
  production core.
- **Rationale**: The project already supports published events, premium access
  checks, and basic registration. Extending that domain is the simplest way to
  deliver member value quickly while preserving access integrity and admin
  operability.
- **Alternatives considered**:
  - Create a standalone ticketing module: rejected because it duplicates core
    event data and increases operational complexity for a pilot scope.
  - Integrate an external event platform now: rejected because the MVP must stay
    admin-managed inside the existing product without adding external
    dependencies.

## Decision 2: Model waitlist and attendance as explicit registration states with audit context

- **Decision**: Represent waitlist, confirmation, cancellation, attendance, and
  promotion outcomes on the registration record, with a lightweight audit trail
  for admin-triggered roster changes.
- **Rationale**: Registration is the operational source of truth for member
  participation, so keeping roster state in one record simplifies member views,
  admin reporting, and replay eligibility checks.
- **Alternatives considered**:
  - Separate waitlist table: rejected because the first release only needs one
    member-to-event registration record with state transitions, not parallel
    reservation systems.
  - Manual spreadsheet-style attendance outside the platform: rejected because
    it breaks trust, visibility, and admin self-service goals.

## Decision 3: Store agenda, speakers, and replay metadata as event-owned content

- **Decision**: Add event-owned agenda items, speaker summaries, and replay
  publication metadata directly to the event domain rather than treating replay
  as a separate content product.
- **Rationale**: Members need all operational context in one event detail view,
  and admins need one place to maintain that context without switching tools.
- **Alternatives considered**:
  - Reuse generic blog or resource content for agendas and speakers: rejected
    because event detail pages need structured ordering and event-specific
    visibility.
  - Defer replay publication entirely: rejected because post-event value is a
    core story in this feature scope.

## Decision 4: Reuse in-app notifications for registration and replay changes

- **Decision**: Use the current notification infrastructure for confirmation,
  waitlist, promotion, cancellation, and replay-availability updates.
- **Rationale**: The platform already persists in-app notifications, so event
  state changes can become visible to members quickly without introducing a new
  messaging stack.
- **Alternatives considered**:
  - Email-only event updates: rejected because the member experience already has
    a notification center and this feature needs fast in-product feedback.
  - No notifications in MVP: rejected because waitlist and replay flows become
    confusing without state-change visibility.
