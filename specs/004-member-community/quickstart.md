# Quickstart: Member Community

## Goal

Validate that members can participate in the community, follow relevant topics,
receive discussion notifications, and that administrators can moderate and
observe community health.

## Prerequisites

- Seeded active member accounts
- Seeded administrator account
- Working local auth and notifications configuration from the current platform

## Scenario 1: Read and post in the community

1. Sign in as a member.
2. Open the member community page.
3. Confirm the feed shows recent discussions with topic labels.
4. Create a new post with a title, body, and one or more topic tags.
5. Confirm the post appears in the feed immediately and after refresh.

## Scenario 2: Reply and receive a notification

1. Reply to an existing discussion as a second member account.
2. Sign back in as the original post author.
3. Confirm a community reply notification is visible.
4. Open the referenced discussion and confirm the reply is present.

## Scenario 3: Filter by topic

1. Open the community feed as a member.
2. Select one topic tag filter.
3. Confirm only matching discussions remain visible.
4. Clear the filter and confirm the full feed returns.

## Scenario 4: Moderate from admin

1. Sign in as an administrator.
2. Open the community moderation area.
3. Hide one post or reply with a reason.
4. Confirm the hidden item no longer appears for members.
5. Restore the item and confirm it becomes visible again.

## Scenario 5: Review engagement metrics

1. Open the admin analytics area.
2. Confirm post count, reply count, active contributors, and moderation counts
   reflect the seeded or test activity.

## Suggested Validation Commands

```bash
npm run lint
npx tsc --noEmit
npm run test:integration
npm run test:contract
npm run prisma:seed
npm run build
```
