# Quickstart: Referral Program

## Goal

Validate that the referral program works end to end for member growth,
qualification, dashboard visibility, and admin operations.

## Prerequisites

- A seeded active member who can share referrals
- A seeded administrator account
- At least one eligible paid offer available in the billing sandbox
- Working local auth, payments, and notifications configuration from the
  production-core branch

## Scenario 1: Capture a referral during signup

1. Sign in as an active member and open the referral dashboard.
2. Copy the personal referral link or code.
3. In a fresh browser session, open the referral link or enter the code during signup.
4. Complete registration for a new member account.
5. Confirm the new account is linked to the original referrer and shows referral
   context during onboarding.

## Scenario 2: Qualify the referral on the first paid conversion

1. Stay signed in as the referred member.
2. Start checkout for an eligible paid offer.
3. Complete the sandbox payment flow until it reaches the confirmed final state.
4. Confirm the referral becomes qualified exactly once.
5. Confirm reward outcomes are created for both the referrer and referred member.

## Scenario 3: Verify member referral visibility

1. Sign back in as the original referrer.
2. Open the referral dashboard on mobile and desktop widths.
3. Confirm the dashboard shows the personal code, share link, pending or
   qualified counts, and reward timeline.
4. Confirm plain-language status messages explain the referral milestone.

## Scenario 4: Operate the program from admin

1. Sign in as an administrator.
2. Open the referral admin area and review referral performance.
3. Create or update an active referral reward rule.
4. Filter referral records by status and by referrer.
5. Apply a manual adjustment to one reward with a reason.
6. Confirm the updated status appears in both admin reporting and the affected
   member history.

## Scenario 5: Validate integrity edge cases

1. Attempt a self-referral and confirm it is rejected.
2. Attempt to qualify the same referral twice by replaying payment confirmation.
3. Refund or reverse a qualifying payment and confirm the configured reward
   reversal behavior is applied and auditable.

## Suggested Validation Commands

```bash
npm run lint
npx tsc --noEmit
npx prisma db push
npm run prisma:seed
npm run test:integration
npm run test:contract
npm run build
```

## Validation Status

Validated locally on 2026-03-20 with:

- `npx prisma db push`
- `npm run prisma:seed`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run test:integration`
- `npm run test:contract`
- `npm run build`

Referral-specific browser validation can be added later with a dedicated e2e spec.
