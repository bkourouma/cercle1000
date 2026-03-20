# Data Model: Member Community

## Scope

This feature introduces a new protected community domain on top of the current
member platform: discussions, replies, topic tagging, moderation history, and
community-triggered notifications.

## New and Extended Entities

### CommunityTopic

- Represents a reusable discussion theme such as AI productivity, automation,
  leadership, offers, or operations.
- Core fields:
  - `id`
  - `name`
  - `slug`
  - `description`
  - `status`
  - `sortOrder`
- Validation rules:
  - `slug` must be unique
  - only active or published topics appear in the member posting flow

### CommunityPost

- Represents a top-level member discussion item.
- Core fields:
  - `id`
  - `authorUserId`
  - `title`
  - `body`
  - `visibilityStatus`
  - `publishedAt`
  - `replyCount`
  - `lastActivityAt`
- Validation rules:
  - a post must have at least one topic tag
  - hidden posts are excluded from member feeds
  - authorship and timestamps remain durable for auditability

### CommunityPostTopic

- Join entity between a post and one or more topic tags.
- Core fields:
  - `postId`
  - `topicId`
- Validation rules:
  - a post cannot have duplicate topic links

### CommunityReply

- Represents a member-authored reply attached to a discussion post.
- Core fields:
  - `id`
  - `postId`
  - `authorUserId`
  - `body`
  - `visibilityStatus`
  - `publishedAt`
  - `mentionedUserIds`
- Validation rules:
  - replies can only target published or visible posts
  - hidden replies are excluded from member views

### CommunityModerationAction

- Represents an admin action affecting a post or reply.
- Core fields:
  - `id`
  - `targetType`
  - `targetId`
  - `actionType`
  - `reason`
  - `actedByUserId`
  - `createdAt`
- Validation rules:
  - moderation reason is required
  - only administrators can create moderation actions

## Derived Views and Summaries

### CommunityFeedItem

- Member-facing aggregate for a post with:
  - author identity
  - topic tags
  - latest reply preview
  - reply count
  - last activity timestamp

### CommunityNotificationReference

- Stored community event reference used by reply and mention notifications.
- Must point back to:
  - the related post
  - the related reply if applicable
  - the affected target member

### CommunityAdminSummary

- Admin-facing community health snapshot with:
  - post count
  - reply count
  - active contributors
  - hidden items
  - moderation actions over the selected window

## Relationships

- A `User` can author many `CommunityPost` and `CommunityReply` records.
- A `CommunityPost` can have many `CommunityReply` records.
- A `CommunityPost` can map to many `CommunityTopic` records through `CommunityPostTopic`.
- A `CommunityModerationAction` can target either a `CommunityPost` or a `CommunityReply`.
- Community-triggered notifications reference the related member and conversation item.

## Integrity Requirements

- Member feeds exclude hidden or moderated community items.
- Reply counts and last activity timestamps stay consistent after each post or reply change.
- Mention notifications are created once per affected member per community event.
- Moderation history remains traceable even when content is hidden from normal member views.
