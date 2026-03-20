# Phase 0 Research: Member Community

## Decision 1: Start with discussion-first community, not chat-first community

- **Decision**: The MVP community centers on a discussion feed with posts and
  replies rather than instant messaging or live chat.
- **Rationale**: A persistent feed is easier to moderate, more valuable for
  knowledge sharing, and better aligned with the platform's learning and member
  support goals.
- **Alternatives considered**:
  - Real-time chat: rejected because it raises moderation, delivery, and support
    complexity too early.
  - Comment-only community attached to courses: rejected because the user asked
    for a broader member community space.

## Decision 2: Keep topic tags curated or admin-managed in the MVP

- **Decision**: Topic tags are platform-managed labels around AI and business
  themes, even if members can choose from them when posting.
- **Rationale**: Curated tags keep the feed understandable, support topic
  filtering, and avoid taxonomy sprawl during the pilot.
- **Alternatives considered**:
  - Fully free-form member-created tags: rejected because it quickly becomes noisy.

## Decision 3: Use stored notifications for replies and mentions

- **Decision**: Reply and mention events create persisted notifications through
  the platform's existing notification service.
- **Rationale**: The notification boundary already exists and provides the right
  audit trail for member follow-up.
- **Alternatives considered**:
  - Only show in-feed badges: rejected because it weakens re-engagement.
  - Add push delivery now: rejected because it is out of scope for the MVP.

## Decision 4: Moderate by visibility state rather than hard delete

- **Decision**: Admin moderation hides or restores content through a visibility
  state plus a moderation action history instead of permanent deletion by default.
- **Rationale**: Hidden-state moderation preserves auditability and makes
  recovery or review possible if a moderation call needs to be revisited.
- **Alternatives considered**:
  - Hard-delete content on first action: rejected because it removes context and
    weakens operational traceability.

## Decision 5: Keep engagement metrics simple and operational

- **Decision**: The admin overview tracks core counts such as posts, replies,
  active contributors, and moderation actions.
- **Rationale**: These metrics are enough to judge whether the pilot community
  is alive and healthy without building a full analytics system.
- **Alternatives considered**:
  - Deep engagement analytics: rejected because it adds complexity without being
    necessary for an MVP launch decision.

## Decision 6: Keep participation limited to authenticated members

- **Decision**: Only signed-in members can read and contribute to the community.
- **Rationale**: This preserves trust, reduces spam risk, and keeps community
  value tied to member access rather than public traffic.
- **Alternatives considered**:
  - Public read access with member-only posting: rejected because it adds content
    visibility questions and moderation risk beyond the current goal.
