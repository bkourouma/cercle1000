# Feature Specification: Referral Program for Le Cercle des 1000

**Feature Branch**: `[003-referral-program]`  
**Created**: 2026-03-20  
**Status**: Draft  
**Input**: User description: "Implement an ambassador referral program with unique referral codes, referral link tracking on signup, attribution after first successful payment, reward rules for the referrer and referred member, a member referral dashboard, and admin referral reporting with manual adjustments."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Refer a new paying member (Priority: P1)

An eligible member shares a personal referral link or code, a visitor joins
through that referral, and the referral becomes qualified when the new member
completes a first eligible paid purchase.

**Why this priority**: This is the smallest end-to-end slice that creates
measurable growth value. Without reliable capture and qualification, the
referral program has no business impact.

**Independent Test**: Share a member referral link, create a new account from
that link, complete a first eligible purchase, and confirm the referral is
captured once and marked qualified with the right reward outcome.

**Acceptance Scenarios**:

1. **Given** an eligible member has an active referral code, **When** that
   member shares the referral link and a visitor registers through it, **Then**
   the new member account stores the referring member and referral source.
2. **Given** a newly referred member completes a first eligible paid purchase,
   **When** payment reaches a confirmed final state, **Then** the referral is
   qualified exactly once and both reward outcomes are created according to the
   active program rules.
3. **Given** a visitor enters an invalid, expired, or self-owned referral code,
   **When** signup or qualification is attempted, **Then** the referral is
   rejected without creating attribution or rewards.

---

### User Story 2 - Track referral progress and rewards (Priority: P2)

A member can open a referral dashboard to find their code, share links, see the
status of invited people, and understand which rewards are pending, earned, or
already used.

**Why this priority**: Members need visibility to trust the program and keep
sharing. Without a clear dashboard, support load rises and referral momentum
drops.

**Independent Test**: Sign in as a member with mixed referral activity and
confirm the dashboard shows the personal link, referral pipeline, reward
history, and clear status messages without using admin tools.

**Acceptance Scenarios**:

1. **Given** a member opens the referral area, **When** the page loads, **Then**
   the member sees a personal referral code, shareable link, and a summary of
   pending, qualified, rewarded, and cancelled referrals.
2. **Given** a referred account is still in progress, **When** the member views
   referral details, **Then** the program shows the current milestone and the
   next action needed for qualification.
3. **Given** a reward has been granted, adjusted, revoked, or used, **When**
   the member checks reward history, **Then** the timeline shows the latest
   status and reason in plain language.

---

### User Story 3 - Operate and govern the program from admin (Priority: P2)

An administrator configures reward rules, reviews referral performance, and
resolves exceptions by making traceable manual adjustments without developer
support.

**Why this priority**: Referral growth must remain controllable and auditable.
The business cannot run a live incentive program if every rule change or
exception requires engineering help.

**Independent Test**: Sign in as an administrator, publish or update a reward
rule, review referral records, make a manual adjustment on one case, and verify
that both admin reporting and member-facing status reflect the change.

**Acceptance Scenarios**:

1. **Given** an administrator changes an active referral reward rule, **When**
   the rule is saved, **Then** future qualifying referrals use the updated rule
   while existing qualified referrals preserve their recorded outcome.
2. **Given** an administrator reviews referral activity, **When** they filter
   by member, status, period, or reward state, **Then** the matching referral
   records and totals are available for operational follow-up.
3. **Given** an administrator approves, corrects, or revokes a reward manually,
   **When** the adjustment is confirmed, **Then** the new status, reason, and
   acting administrator are recorded and visible in operational history.

### Edge Cases

- A member attempts to use their own referral code or create a second account to
  self-qualify.
- A visitor arrives through one referral link but later enters a different code
  before completing registration.
- A referred member completes multiple payments, but only the first eligible
  paid conversion should count toward referral qualification.
- A qualifying payment is later refunded, reversed, or marked fraudulent after
  rewards were already created.
- An administrator changes reward rules while some referred members are mid-flow
  between signup and first purchase.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST assign each eligible member a unique referral code
  and shareable referral link.
- **FR-002**: The system MUST capture referral attribution from a valid incoming
  referral link or manually entered referral code before account creation is
  completed.
- **FR-003**: The system MUST carry valid referral attribution from visitor
  entry through registration so the referred member is linked to the referrer on
  the created account.
- **FR-004**: The system MUST prevent self-referrals, duplicate attribution, and
  referral creation from invalid, expired, or ineligible codes.
- **FR-005**: The system MUST qualify a referral only when the referred member
  completes a first eligible paid purchase that reaches a confirmed final state.
- **FR-006**: The system MUST ensure referral qualification is idempotent so the
  same referral cannot be qualified or rewarded more than once by repeated
  payment events or repeated reconciliation attempts.
- **FR-007**: The system MUST support active referral reward rules that define
  the benefit for the referrer and the referred member.
- **FR-008**: The system MUST record the reward outcome created for each
  qualified referral, including current status and any later change.
- **FR-009**: Members MUST be able to view their referral code, referral link,
  referral counts, referral statuses, and reward history from a dedicated
  referral dashboard.
- **FR-010**: The member referral dashboard MUST explain, in plain language, why
  each referral is pending, qualified, rewarded, cancelled, or revoked.
- **FR-011**: Administrators MUST be able to create, activate, update, archive,
  and review referral reward rules without code changes.
- **FR-012**: Administrators MUST be able to search, filter, and review referral
  records and reward records by member, status, date range, and outcome.
- **FR-013**: Administrators MUST be able to apply manual reward adjustments,
  reversals, or approvals with a required reason and an auditable operator trail.
- **FR-014**: The system MUST notify affected members when referral milestones
  occur, including successful qualification, reward grant, reward reversal, or
  required follow-up.
- **FR-015**: The system MUST preserve a traceable operational history for
  referral creation, qualification, rule application, notification, and manual
  adjustment events.

### Key Entities *(include if feature involves data)*

- **Referral Profile**: A member-facing identity for the program that includes
  the personal referral code, shareable link, eligibility status, and summary
  counters.
- **Referral Attribution**: The record linking a visitor or newly created member
  to the referring member, including capture source, lifecycle status, and the
  qualifying purchase relationship.
- **Referral Reward Rule**: An admin-managed rule that defines who is eligible,
  when a referral qualifies, and what benefit the referrer and referred member
  each receive.
- **Referral Reward Outcome**: The benefit record generated from a qualified
  referral, with status such as pending, granted, used, cancelled, or revoked.
- **Referral Adjustment Event**: A traceable admin action that changes a reward
  outcome or referral status and records the reason and operator.

## Assumptions & Scope Boundaries

- Every active member is eligible to share a referral code in the MVP; a
  separate ambassador tier or application workflow is out of scope for this
  phase.
- A referral qualifies only on the referred member's first eligible successful
  paid conversion, not on every later purchase.
- The MVP supports admin-configured platform benefits and member incentives, but
  not external cash payouts, tax handling, or commission settlement.
- Only one referrer can be attached to a new member account, and the first valid
  referral captured before registration completion wins.
- Advanced fraud scoring, multi-level referrals, offline partner tracking, and
  third-party affiliate networks remain out of scope for this release.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of valid referred signups in pilot use retain the correct
  referrer from first visit through completed registration.
- **SC-002**: 95% of eligible first paid conversions create exactly one
  qualified referral outcome and the correct reward state within 5 minutes of
  payment confirmation.
- **SC-003**: 90% of members in pilot testing can find and copy their referral
  link and understand their referral status within 30 seconds of opening the
  referral dashboard.
- **SC-004**: Administrators can update an active referral rule or resolve a
  single referral exception in under 10 minutes without developer assistance.
- **SC-005**: Support requests related to "missing referral credit" stay below
  5% of all qualified referral cases during the first live pilot month.
