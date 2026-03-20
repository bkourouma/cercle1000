# Data Model: Production Platform Core

## Scope

This feature does not introduce a new business domain. Instead, it turns the
existing MVP entities into durable production records and adds the missing
supporting records required for secure identity and reliable recovery.

## Identity and Security Additions

### User

- Persisted account record used for authentication and role enforcement.
- Must store verified lifecycle state, not only credentials.
- Key additions for this phase:
  - durable password hash
  - verified or unverified state
  - suspension state
  - last successful login time

### VerificationToken

- Used to confirm email ownership after registration.
- Key fields:
  - `identifier`
  - `token`
  - `expiresAt`
- Rules:
  - expired tokens cannot activate accounts
  - a used token must not be reusable

### PasswordResetToken

- Used for account recovery.
- Key fields:
  - `userId`
  - `token`
  - `expiresAt`
  - `usedAt`
- Rules:
  - only the latest valid token remains usable
  - used or expired tokens are invalid

### Session / Account

- Persistent auth records used by Auth.js-backed login flows.
- Rules:
  - sessions are revoked on suspension or explicit sign-out
  - account linkage must remain unique per provider/identifier pair

## Admin-Managed Production Records

### Managed Content Record

- Existing content entities such as page sections, blog posts, FAQ, courses,
  lessons, resources, offers, and events become authoritative stored records.
- Cross-cutting requirements:
  - explicit lifecycle status
  - author or updater traceability
  - timestamps for create/update/publish events

### User Access Change

- Represents an admin-initiated role or status adjustment.
- Key fields:
  - affected user
  - previous role/status
  - new role/status
  - actor
  - reason (optional but recommended)
  - created timestamp

## Commerce Persistence Rules

### PaymentTransaction

- Remains the ledger of payment attempts and final outcomes.
- Key additions for this phase:
  - persistent checkout initiation reference
  - provider payload correlation identifiers
  - final receipt reference
  - optional failure reason

### Entitlement

- Derived access grant created from confirmed payment, admin action, or free access rule.
- Rules:
  - unique active scope per member and protected resource unless explicitly designed otherwise
  - activation and revocation history must remain explainable from source events

## Learning Persistence Rules

### LessonProgress

- Authoritative lesson-level progress record.
- Key rules:
  - one record per member and lesson
  - transitions only from not started -> in progress -> completed unless reset intentionally
  - timestamps must support resume and recency features

### CourseProgress View / Derived Summary

- Derived from lesson progress rather than stored as the sole source of truth.
- Supports dashboards, completion percentages, and recommendation logic.

### Certificate

- Issued only from stored completion state and configured certificate policy.
- Key additions for this phase:
  - issuance trace to the completion rule
  - revocation reason when revoked

## Relationships To Preserve

- A `User` owns a `Profile`, sessions, recovery tokens, progress records,
  transactions, entitlements, and certificates.
- `Offer` and `EntitlementRule` determine what a successful payment can unlock.
- `PaymentTransaction` can create or update one or more `Entitlement` records.
- `LessonProgress` drives derived module, course, and certificate state.

## Integrity Requirements

- Payment provider references remain unique.
- Reset and verification tokens expire automatically by rule.
- Suspended users cannot gain new access until reactivated.
- Certificate issuance remains reproducible from stored learning data.
