# Data Model: Member Events and Attendance

## Event

- **Purpose**: Represents a published member or premium event that members can
  discover, register for, attend, or replay.
- **Key fields**:
  - `id`
  - `title`
  - `slug`
  - `summary`
  - `description`
  - `eventType`
  - `status`
  - `accessPolicy`
  - `startsAt`
  - `endsAt`
  - `registrationOpensAt`
  - `registrationClosesAt`
  - `capacity`
  - `locationType`
  - `locationValue`
  - `replayUrl`
  - `replayPublishedAt`
  - `replayVisibility`
- **Relationships**:
  - has many `EventAgendaItem`
  - has many `EventSpeaker`
  - has many `EventRegistration`
  - has many `EventRosterAction`
- **Validation rules**:
  - `capacity` must be zero or greater
  - `registrationClosesAt` cannot be earlier than `registrationOpensAt`
  - `endsAt` cannot be earlier than `startsAt`
  - replay metadata cannot be published before the event exists
- **State transitions**:
  - `draft` -> `published`
  - `published` -> `completed`
  - `published` -> `cancelled`

## EventAgendaItem

- **Purpose**: Represents one ordered agenda block shown on the event detail
  page.
- **Key fields**:
  - `id`
  - `eventId`
  - `title`
  - `description`
  - `startsAt`
  - `endsAt`
  - `sortOrder`
- **Relationships**:
  - belongs to `Event`
- **Validation rules**:
  - agenda items must belong to exactly one event
  - `sortOrder` must remain unique within an event

## EventSpeaker

- **Purpose**: Represents a visible speaker or host for the event detail page.
- **Key fields**:
  - `id`
  - `eventId`
  - `displayName`
  - `roleLabel`
  - `bioSummary`
  - `avatarAssetUrl`
  - `sortOrder`
- **Relationships**:
  - belongs to `Event`
- **Validation rules**:
  - `displayName` is required
  - speaker ordering must remain stable within one event

## EventRegistration

- **Purpose**: Tracks a member’s request and participation status for one event.
- **Key fields**:
  - `id`
  - `eventId`
  - `userId`
  - `status`
  - `attendanceStatus`
  - `waitlistPosition`
  - `sourceType`
  - `registeredAt`
  - `confirmedAt`
  - `cancelledAt`
  - `attendanceMarkedAt`
  - `replayGrantedAt`
- **Relationships**:
  - belongs to `Event`
  - belongs to `User`
  - has many `EventRosterAction`
- **Validation rules**:
  - one registration per member per event
  - only eligible users can move to `confirmed`
  - waitlist position is required when status is `waitlisted`
- **State transitions**:
  - `pending` -> `confirmed`
  - `pending` -> `waitlisted`
  - `waitlisted` -> `confirmed`
  - `confirmed` -> `cancelled`
  - `confirmed` -> `attended`
  - `confirmed` -> `missed`

## EventRosterAction

- **Purpose**: Captures admin-driven operational changes affecting event roster,
  attendance, or replay access.
- **Key fields**:
  - `id`
  - `eventId`
  - `registrationId`
  - `actorUserId`
  - `actionType`
  - `reason`
  - `createdAt`
- **Relationships**:
  - belongs to `Event`
  - optionally belongs to `EventRegistration`
  - belongs to `User` as actor
- **Validation rules**:
  - admin actor is required
  - reason is required for roster or attendance overrides
