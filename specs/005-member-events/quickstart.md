# Quickstart: Member Events and Attendance

## Goal

Validate that members can discover and register for events, follow waitlist and
attendance outcomes, access replay information when eligible, and that
administrators can operate rosters and replay publication without developer
help.

## Prerequisites

- Seeded active member and premium member accounts
- Seeded administrator account
- Local database configured and seeded
- Working local notifications and entitlement configuration from the production core
- Event routes available locally at `/evenements-membre`, `/admin/events`, and `/notifications`

## Scenario 1: Browse and register for an event

1. Sign in as a member.
2. Open the member events catalog.
3. Confirm the catalog shows upcoming events with access level, schedule, and
   availability.
4. Open one event detail page.
5. Register for an eligible event.
6. Refresh and confirm the registration status remains visible.

## Scenario 2: Verify premium access enforcement

1. Sign in as a free member.
2. Open a premium-only event.
3. Attempt to register.
4. Confirm the platform explains that premium access is required and does not
   confirm the registration.

## Scenario 3: Verify waitlist and replay

1. Fill an event to capacity.
2. Register another eligible member.
3. Confirm the member is waitlisted.
4. Promote that member or free a seat from admin.
5. Mark the event complete and publish a replay.
6. Confirm the eligible member can see replay availability from the member
   experience.

## Scenario 4: Operate the event from admin

1. Sign in as an administrator.
2. Open the admin event operations area.
3. Review the roster, confirmed registrations, and waitlist.
4. Update capacity or attendee state.
5. Mark attendance for one registered member.
6. Publish replay access for a completed event.
7. Confirm member-facing event states update correctly.

## Suggested Validation Commands

```bash
npx prisma db push
npx prisma generate
npm run prisma:seed
npm run lint
npx tsc --noEmit
npm run test:integration
npm run test:contract
npm run test:ci
npm run build
```
