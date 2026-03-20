# Phase 0 Research: Referral Program

## Decision 1: Keep referral eligibility open to all active members in the MVP

- **Decision**: Every active member receives a referral identity and can share a
  referral code in the initial release, while the existing `ambassador` role is
  reserved for later differentiated programs.
- **Rationale**: The user request calls for unique referral codes per member,
  and open eligibility maximizes pilot growth without adding application or
  approval workflows.
- **Alternatives considered**:
  - Restrict referrals to ambassadors only: rejected because it conflicts with
    the requested per-member code model and slows pilot learning.
  - Allow guest or visitor referrals: rejected because reward ownership and
    auditability become unreliable.

## Decision 2: Lock attribution to the first valid referral captured before signup completes

- **Decision**: The first valid referral captured for a visitor remains the
  authoritative attribution through account creation, unless the attribution is
  invalidated before registration completes.
- **Rationale**: First-touch attribution reduces ambiguity, prevents last-minute
  code swapping abuse, and keeps the member-facing rule simple to explain.
- **Alternatives considered**:
  - Last-touch attribution: rejected because it is easier to manipulate and
    harder to explain in support cases.
  - Allow multiple referrers per signup: rejected because rewards and reporting
    would become ambiguous.

## Decision 3: Qualify referrals only from the first confirmed eligible paid conversion

- **Decision**: A referral qualifies when the referred member completes a first
  eligible paid purchase that reaches a final confirmed payment state.
- **Rationale**: This aligns referral reward timing with the platform's existing
  monetization integrity rules and avoids rewarding signups that never convert.
- **Alternatives considered**:
  - Qualify on registration only: rejected because it creates low-quality or
    spam-driven incentives.
  - Qualify on any later purchase: rejected because it weakens the "first
    conversion" program clarity and complicates member expectations.

## Decision 4: Snapshot reward rules at qualification time

- **Decision**: Each qualified referral stores the rule outcome that applied at
  the moment of qualification, instead of re-evaluating historical referrals
  every time an admin changes the active rule.
- **Rationale**: This preserves trust, prevents retroactive drift in earned
  benefits, and keeps audit and support review straightforward.
- **Alternatives considered**:
  - Recalculate all historical rewards on rule change: rejected because members
    could see earned benefits change unexpectedly.
  - Freeze all rules forever: rejected because admins need operational agility.

## Decision 5: Separate referral status from reward outcome status

- **Decision**: Model referral lifecycle state independently from each reward
  outcome so the program can show one qualified referral with different statuses
  for the referrer reward and the referred-member reward.
- **Rationale**: Qualification, grant, use, reversal, and manual intervention do
  not always happen at the same time for each beneficiary.
- **Alternatives considered**:
  - Single status field for the whole referral: rejected because it cannot
    explain mixed states cleanly in member dashboards or admin operations.

## Decision 6: Treat manual adjustments as first-class audited events

- **Decision**: Admin approvals, reversals, corrections, and goodwill credits
  are stored as explicit adjustment events linked to the affected referral or
  reward outcome.
- **Rationale**: The feature requires manual adjustments, and those actions must
  remain explainable to both administrators and support teams.
- **Alternatives considered**:
  - Overwrite reward records directly: rejected because it removes the reason and
    actor trail needed for trust and reconciliation.

## Decision 7: Reuse the existing payment and notification boundaries

- **Decision**: Hook referral qualification into the current payment
  confirmation flow and route milestone messages through the existing
  notification service.
- **Rationale**: Referral qualification depends on payment truth, and reusing
  those boundaries keeps side effects centralized and consistent.
- **Alternatives considered**:
  - Build a separate referral processor or outbound notification path: rejected
    because it duplicates already-established operational boundaries.
