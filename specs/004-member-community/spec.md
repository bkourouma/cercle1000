# Feature Specification: Member Community for Le Cercle des 1000

**Feature Branch**: `[004-member-community]`  
**Created**: 2026-03-20  
**Status**: Draft  
**Input**: User description: "Implement a real member community space with a discussion feed, post creation and replies, topic tags around AI and business use cases, admin moderation tools, simple engagement metrics, and notifications for replies and mentions."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Join the discussion feed and participate (Priority: P1)

A signed-in member opens the community space, reads relevant conversations,
publishes a post, and replies to another member from a mobile-friendly feed.

**Why this priority**: This is the smallest slice that creates retention value.
If members cannot reliably read and contribute to discussions, the community has
no practical product impact.

**Independent Test**: Sign in as a member, open the community feed, create a
post with a topic tag, reply to an existing post, and confirm the new activity
appears immediately in the feed and on a fresh reload.

**Acceptance Scenarios**:

1. **Given** a signed-in member opens the community area, **When** the feed
   loads, **Then** the member sees recent published posts with author, topic,
   replies, and clear posting actions.
2. **Given** a member submits a valid post, **When** the post is published,
   **Then** the conversation appears in the feed with the selected topic tag and
   the correct author identity.
3. **Given** a member replies to a discussion, **When** the reply is saved,
   **Then** the reply is attached to the right conversation and visible to other
   members.

---

### User Story 2 - Follow relevant topics and notifications (Priority: P2)

A member filters conversations by topic and receives clear notifications when
someone replies to their discussion or mentions them.

**Why this priority**: Once the base feed exists, relevance and re-engagement
matter most. Topic visibility and reply awareness are the next step to keeping
members active.

**Independent Test**: Sign in as a member, filter the feed by a topic, create a
reply from another account, and confirm the original member sees both the topic
view and the new notification state.

**Acceptance Scenarios**:

1. **Given** a member selects one or more topic tags, **When** the feed
   refreshes, **Then** only matching conversations are shown with an easy way to
   reset the filter.
2. **Given** another member replies to a member's post, **When** the reply is
   published, **Then** the original author receives a community notification.
3. **Given** a member is mentioned in a post or reply, **When** the mention is
   published, **Then** the mentioned member receives a notification that points
   back to the conversation.

---

### User Story 3 - Moderate and steer community health from admin (Priority: P2)

An administrator reviews flagged or recent community activity, hides unsafe
content, and follows simple engagement metrics without developer support.

**Why this priority**: A live community must remain safe, on-topic, and
operable. Without moderation and visibility, the feature creates support and
brand risk.

**Independent Test**: Sign in as an administrator, review recent community
activity, hide one post, resolve one moderation case, and confirm community
metrics and member-facing visibility update accordingly.

**Acceptance Scenarios**:

1. **Given** an administrator reviews community activity, **When** they open
   the admin moderation area, **Then** they can see recent posts, replies, and
   moderation status with enough context to act.
2. **Given** an administrator hides or restores a conversation item, **When**
   the moderation action is confirmed, **Then** the visibility changes for
   members and the reason is recorded.
3. **Given** community activity changes over time, **When** an administrator
   checks the engagement overview, **Then** they can see simple counts for posts,
   replies, active contributors, and moderation interventions.

### Edge Cases

- A member submits an empty or overly long post on a slow mobile connection.
- A reply targets a post that has just been hidden or archived by an
  administrator.
- A member mentions someone who no longer has active access to the platform.
- Multiple topic tags apply to the same post, but the feed must stay readable on
  small screens.
- An administrator hides a post that already has visible replies.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide an authenticated member community feed for
  reading recent published discussions.
- **FR-002**: Members MUST be able to create discussion posts with a title,
  body, and at least one topic tag.
- **FR-003**: Members MUST be able to reply to published discussion posts.
- **FR-004**: The system MUST persist community posts, replies, authors,
  visibility state, and timestamps in the production data layer.
- **FR-005**: The system MUST expose topic tags that help members browse
  conversations around AI usage, business operations, and related program themes.
- **FR-006**: Members MUST be able to filter the community feed by topic tag.
- **FR-007**: The system MUST notify a member when someone replies to their post.
- **FR-008**: The system MUST notify a member when they are mentioned in a post
  or reply.
- **FR-009**: Community notifications MUST include enough context for the member
  to return to the relevant conversation.
- **FR-010**: Administrators MUST be able to review recent community activity,
  hide content, restore content, and record a moderation reason without code changes.
- **FR-011**: Hidden community content MUST no longer appear in member-facing
  feeds while remaining available for admin review.
- **FR-012**: The system MUST preserve an auditable moderation history for
  community visibility changes and operator actions.
- **FR-013**: Administrators MUST be able to review simple community health
  metrics including post count, reply count, active contributors, and moderation actions.
- **FR-014**: The system MUST keep the primary member community journeys usable
  on mobile screens without requiring desktop-only interactions.

### Key Entities *(include if feature involves data)*

- **Community Post**: A member-authored discussion item with topic tags, body,
  author identity, visibility state, and engagement counters.
- **Community Reply**: A member-authored response attached to a post with its
  own author, mention context, and visibility state.
- **Community Topic Tag**: A managed label used to classify discussions by
  relevant AI or business themes.
- **Moderation Action**: An administrator record describing a hide, restore, or
  review decision, including reason and operator.
- **Community Notification Event**: A member notification triggered by a reply
  or mention and linked back to a specific conversation item.

## Assumptions & Scope Boundaries

- The MVP community is available only to authenticated members and
  administrators; public visitors do not see or join discussions.
- The first release supports text posts and replies only, not file uploads,
  reactions, polls, or direct messaging.
- Topic tags are seeded or admin-managed platform labels rather than fully free
  member-created taxonomy in this phase.
- Moderation focuses on visibility control and audit history, not automated
  trust scoring or advanced abuse detection.
- Rich social mechanics such as following members, private groups, reputation
  scores, and live chat remain out of scope for this release.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 90% of pilot members can open the community feed and publish a
  first post in under 2 minutes on mobile.
- **SC-002**: 90% of pilot members can find a relevant conversation by topic tag
  in under 30 seconds.
- **SC-003**: 95% of reply and mention notifications are recorded and visible to
  the targeted member within 1 minute of publication.
- **SC-004**: Administrators can hide or restore a community item with a reason
  in under 3 minutes without developer assistance.
- **SC-005**: The pilot community reaches at least one post or reply from 30% of
  active members during the first month after launch.
