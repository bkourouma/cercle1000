# Data Model: Referral Program

## Scope

This feature adds a new growth domain on top of the current production core:
member referral identity, referral attribution, qualification, reward outcomes,
and admin-governed program rules.

## New and Extended Entities

### ReferralProfile

- Represents the member's identity inside the referral program.
- Core fields:
  - `memberId`
  - `referralCode`
  - `eligibilityStatus`
  - `shareLink`
  - `createdAt`
  - `disabledAt`
- Validation rules:
  - `referralCode` must be unique across all referral profiles
  - only eligible active members can hold an active profile
  - the share link must resolve back to the same referral identity

### ReferralAttribution

- Represents the captured relationship between a referrer and a referred person.
- Core fields:
  - `id`
  - `referrerMemberId`
  - `referredUserId`
  - `capturedFrom`
  - `capturedAt`
  - `registeredAt`
  - `qualifiedAt`
  - `qualifyingPaymentId`
  - `status`
- Validation rules:
  - one new member can have at most one active referral attribution
  - self-referrals are invalid
  - only the first valid attribution captured before signup completion can be registered
- Lifecycle states:
  - `captured`
  - `registered`
  - `pending_qualification`
  - `qualified`
  - `cancelled`
  - `revoked`

### ReferralRewardRule

- Represents the admin-managed program rule used to determine qualification and reward behavior.
- Core fields:
  - `id`
  - `name`
  - `status`
  - `effectiveFrom`
  - `effectiveTo`
  - `eligibleOfferScope`
  - `qualificationTrigger`
  - `referrerBenefitType`
  - `referrerBenefitValue`
  - `referredBenefitType`
  - `referredBenefitValue`
  - `reversalPolicy`
- Validation rules:
  - only active rules can be used for future qualification
  - overlapping active default rules for the same audience or offer scope are not allowed
  - existing qualified referrals keep the applied rule snapshot even after later rule changes

### ReferralRewardOutcome

- Represents the benefit generated for one beneficiary from a qualified referral.
- Core fields:
  - `id`
  - `referralAttributionId`
  - `beneficiaryUserId`
  - `beneficiaryRole`
  - `rewardType`
  - `rewardValue`
  - `status`
  - `grantedAt`
  - `usedAt`
  - `reversedAt`
  - `statusReason`
  - `appliedRuleSnapshot`
- Validation rules:
  - each beneficiary can have only one primary reward outcome per qualified referral unless a manual adjustment explicitly creates an extra goodwill outcome
  - reward status changes must preserve history and reason
- Lifecycle states:
  - `pending`
  - `granted`
  - `used`
  - `cancelled`
  - `revoked`

### ReferralAdjustmentEvent

- Represents a traceable admin intervention affecting a referral or reward.
- Core fields:
  - `id`
  - `targetType`
  - `targetId`
  - `actionType`
  - `previousStatus`
  - `newStatus`
  - `reason`
  - `actedByUserId`
  - `createdAt`
- Validation rules:
  - `reason` is required for every manual adjustment
  - the acting user must hold administrator privileges

## Derived Views and Summaries

### ReferralDashboardSummary

- Member-facing aggregate derived from referral attributions and reward outcomes.
- Must expose:
  - personal code and share link
  - total invites
  - pending qualifications
  - qualified referrals
  - granted rewards
  - revoked or cancelled cases
  - latest milestone timeline

### ReferralAdminReport

- Admin-facing filtered view over referral activity.
- Must support slicing by:
  - date window
  - referrer
  - referred member
  - attribution status
  - reward status
  - active rule

## Relationships

- A `User` can own one `ReferralProfile`.
- A `ReferralProfile` can originate many `ReferralAttribution` records.
- A `ReferralAttribution` links one referrer to one referred member account.
- A `ReferralAttribution` can reference one qualifying `PaymentTransaction`.
- A `ReferralRewardRule` can be snapshotted into many `ReferralRewardOutcome` records.
- A qualified `ReferralAttribution` can produce one reward outcome for the
  referrer and one for the referred member.
- A `ReferralAdjustmentEvent` can target either a `ReferralAttribution` or a
  `ReferralRewardOutcome`.

## Integrity Requirements

- Referral capture must remain idempotent for repeated visits or repeated signup submissions.
- Qualification must remain idempotent for repeated payment callbacks or reconciliation jobs.
- Refunded or fraud-reversed qualifying purchases must follow the configured reversal policy.
- Historical member and admin views must remain explainable from stored rule
  snapshots and adjustment events.
