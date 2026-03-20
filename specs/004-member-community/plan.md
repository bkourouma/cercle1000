# Implementation Plan: Member Community

**Branch**: `[004-member-community]` | **Date**: 2026-03-20 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/004-member-community/spec.md`

## Summary

Add a real member community layer to the existing platform so members can read
and publish discussions, reply inside topic-based conversations, receive reply
and mention notifications, and let administrators moderate content plus monitor
simple engagement health without developer intervention.

## Technical Context

**Language/Version**: TypeScript 5.7+ on Node.js 22.12+  
**Primary Dependencies**: Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing notification services, Vitest, Playwright  
**Storage**: PostgreSQL 16+ for community discussions, tags, moderation history, and notification references  
**Testing**: Vitest for integration and contract coverage of feed, posting, replies, notifications, and moderation; Playwright for member and admin community journeys  
**Target Platform**: Responsive web application with authenticated member and admin experiences plus server-side API route handlers  
**Project Type**: Single full-stack web application extending the current production core and referral-enabled platform  
**Performance Goals**: Community feed and topic filtering remain usable within 3 seconds on pilot traffic; new posts and replies appear in the feed immediately after save; reply and mention notifications become visible within 1 minute  
**Constraints**: Must preserve mobile-first readability and posting flow, keep community access limited to authenticated members, maintain moderation auditability, and avoid turning the MVP into a full social network or chat system  
**Scale/Scope**: Pilot community for current members with text posts, text replies, topic tags, notifications, moderation controls, and simple engagement metrics

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

- [x] Scope and success metrics clearly support a user or business outcome.
  The feature directly targets retention, engagement, and community value for
  members while giving administrators safe operational control.
- [x] Mobile-first critical journeys and low-friction usage have been considered.
  Reading, posting, replying, and reviewing notifications are designed as
  mobile-first member actions.
- [x] Access roles, gated content, and payment-linked entitlements are defined.
  Community participation is limited to authenticated members and remains inside
  the protected member experience with admin-only moderation powers.
- [x] Administrator workflows can operate the feature without routine code changes.
  Moderation actions, content visibility control, and community metrics are in scope.
- [x] Work is structured into independently testable user-story increments.
  Feed participation, relevance and notifications, and moderation operations can
  each be delivered and validated independently after shared foundations.

### Post-Design Gate

- [x] Scope and success metrics still map to concrete user and business outcomes.
  The design stays focused on member participation and admin safety, not on
  broad social-network expansion.
- [x] Mobile-first delivery is reflected in architecture and validation plans.
  The member feed, topic filtering, and posting patterns are designed for the
  current responsive app shell.
- [x] Trusted access and commerce integrity are enforced by the design.
  Community surfaces remain role-protected, moderation history is auditable, and
  notification delivery is linked to stored conversation events.
- [x] Admin-managed growth remains feasible without custom engineering.
  The design exposes moderation actions and engagement reporting as admin tools.
- [x] Delivery remains incrementally testable.
  Foundational community records unlock member posting first, then topic-aware
  notifications, then admin moderation and metrics.

## Project Structure

### Documentation (this feature)

```text
specs/004-member-community/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   `-- openapi.yaml
`-- tasks.md
```

### Source Code (repository root)

```text
app/
|-- (member)/
|   `-- communaute/
|-- (admin)/
|   `-- admin/
|       `-- community/
`-- api/
    |-- community/
    `-- admin/
        `-- community/

components/
|-- member/
|   `-- community/
|-- admin/
|   `-- community/
`-- shared/

lib/
|-- auth/
|-- notifications/
|-- validation/
`-- community/

prisma/
|-- migrations/
|-- schema.prisma
`-- seed.ts

tests/
|-- contract/
|-- e2e/
|-- integration/
`-- unit/
```

**Structure Decision**: Extend the existing Next.js application in place by
adding a `lib/community` domain layer plus member/admin routes and APIs in the
established route groups. This keeps community posting, notifications, and
moderation inside the same auth, notification, and admin patterns already used
by the platform.

## Complexity Tracking

No constitution violations are required for this plan. Complexity stays bounded
by reusing the current notification, admin, and member route architecture rather
than introducing real-time systems, messaging, or a separate community service.
