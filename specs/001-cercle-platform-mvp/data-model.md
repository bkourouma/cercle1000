# Data Model: Cercle1000 Platform MVP

## Overview

The MVP data model centers on five business domains:

1. Identity and access
2. Learning and content delivery
3. Commerce and entitlements
4. Events and certificates
5. Administration and notifications

The model is intentionally normalized around access control, payment integrity,
and learning progress so the MVP can expand to new offers, countries, and
learning paths without redesigning its core records.

## Core Entities

### User

- **Purpose**: Authenticated account for any person using the platform.
- **Key fields**:
  - `id`
  - `email` (unique, required)
  - `passwordHash` (required for credentials auth)
  - `status` (`pending_verification`, `active`, `suspended`)
  - `primaryRole` (`member_free`, `member_premium`, `admin`, `ambassador`)
  - `emailVerifiedAt` (nullable)
  - `lastLoginAt` (nullable)
  - `createdAt`
  - `updatedAt`
- **Validation rules**:
  - Email must be unique and verified before premium entitlements become usable.
  - Suspended users cannot create purchases, event registrations, or new lesson
    progress events.
- **Relationships**:
  - One-to-one with `Profile`
  - One-to-many with `Entitlement`, `PaymentTransaction`, `EventRegistration`,
    `LessonProgress`, `Notification`, and `Certificate`

### Profile

- **Purpose**: Member-facing information used for personalization and filtering.
- **Key fields**:
  - `userId`
  - `firstName`
  - `lastName`
  - `country`
  - `phone` (nullable)
  - `profession`
  - `aiLevel`
  - `primaryGoal`
  - `preferredLanguage`
  - `avatarAssetUrl` (nullable)
- **Validation rules**:
  - `country`, `profession`, `aiLevel`, `primaryGoal`, and
    `preferredLanguage` are required before recommendations become available.
- **Relationships**:
  - Belongs to `User`

### RoleAssignment

- **Purpose**: Supports explicit role grants beyond the user's primary role.
- **Key fields**:
  - `id`
  - `userId`
  - `role`
  - `grantedByUserId`
  - `grantedAt`
- **Validation rules**:
  - Only admins can grant or revoke admin and ambassador roles.
- **Relationships**:
  - Belongs to `User`

### Offer

- **Purpose**: Commercial or free product defining what a member can access.
- **Key fields**:
  - `id`
  - `name`
  - `slug`
  - `offerType` (`free`, `subscription_monthly`, `subscription_annual`, `course_one_time`, `event_paid`)
  - `status` (`draft`, `published`, `archived`)
  - `priceAmount`
  - `priceCurrency`
  - `billingInterval` (nullable)
  - `includesEventId` (nullable)
  - `includesCourseId` (nullable)
  - `description`
  - `launchCountryScope`
- **Validation rules**:
  - Published paid offers require a positive amount and at least one attached
    entitlement rule.
  - Free offers must define what access they grant.
- **Relationships**:
  - One-to-many with `EntitlementRule`, `PaymentTransaction`, `CouponRedemption`

### EntitlementRule

- **Purpose**: Declarative rule set mapping an offer to granted access.
- **Key fields**:
  - `id`
  - `offerId`
  - `resourceScope` (`site_section`, `course`, `event`, `resource_library`)
  - `resourceId`
  - `accessLevel`
  - `durationPolicy` (`permanent`, `subscription_bound`, `event_bound`)
- **Validation rules**:
  - Each published offer must have at least one active entitlement rule.
- **Relationships**:
  - Belongs to `Offer`

### Entitlement

- **Purpose**: Actual access right currently active for a user.
- **Key fields**:
  - `id`
  - `userId`
  - `sourceType` (`registration`, `payment`, `admin_override`, `coupon`)
  - `sourceReferenceId`
  - `resourceScope`
  - `resourceId`
  - `status` (`pending`, `active`, `expired`, `revoked`)
  - `startsAt`
  - `endsAt` (nullable)
  - `grantedAt`
- **Validation rules**:
  - A payment-derived entitlement cannot become `active` until its linked
    payment transaction is confirmed.
  - Duplicate active entitlements for the same user/resource pair must be
    merged or prevented.
- **Relationships**:
  - Belongs to `User`
  - Can reference `Offer`, `Course`, `Resource`, or `Event`

### Course

- **Purpose**: Top-level learning product or structured training.
- **Key fields**:
  - `id`
  - `title`
  - `slug`
  - `level` (`discovery`, `productivity`, `value_creation`)
  - `status` (`draft`, `published`, `archived`)
  - `summary`
  - `audienceProfessionTags`
  - `accessPolicy` (`free`, `premium`, `offer_bound`)
  - `coverImageUrl` (nullable)
- **Validation rules**:
  - Published courses require at least one published module.
- **Relationships**:
  - One-to-many with `Module`
  - One-to-many with `CertificatePolicy`

### Module

- **Purpose**: Ordered section within a course.
- **Key fields**:
  - `id`
  - `courseId`
  - `title`
  - `orderIndex`
  - `unlockPolicy` (`immediate`, `after_previous_complete`, `scheduled`)
  - `status`
- **Validation rules**:
  - `orderIndex` must be unique within a course.
- **Relationships**:
  - Belongs to `Course`
  - One-to-many with `Lesson`

### Lesson

- **Purpose**: Smallest learner-facing unit of instruction in the MVP.
- **Key fields**:
  - `id`
  - `moduleId`
  - `title`
  - `slug`
  - `lessonType` (`video`, `text`, `resource_bundle`, `quiz`)
  - `contentBody` or `videoAssetUrl`
  - `estimatedMinutes`
  - `isFreePreview`
  - `status`
  - `orderIndex`
- **Validation rules**:
  - A published lesson must have one primary content source.
  - Preview lessons cannot require a premium entitlement.
- **Relationships**:
  - Belongs to `Module`
  - One-to-many with `LessonProgress`
  - Many-to-many with `Resource`

### LessonProgress

- **Purpose**: Tracks member advancement at lesson level.
- **Key fields**:
  - `id`
  - `userId`
  - `lessonId`
  - `status` (`not_started`, `in_progress`, `completed`)
  - `progressPercent`
  - `completedAt` (nullable)
  - `lastViewedAt`
- **Validation rules**:
  - A lesson can only be `completed` once per user unless explicitly reset by
    an admin.
  - `progressPercent` must remain between 0 and 100.
- **Relationships**:
  - Belongs to `User`
  - Belongs to `Lesson`

### Resource

- **Purpose**: Downloadable or viewable asset in the library or tied to lessons.
- **Key fields**:
  - `id`
  - `title`
  - `slug`
  - `resourceType` (`prompt`, `guide`, `template`, `checklist`, `replay`, `lesson_asset`)
  - `format` (`pdf`, `docx`, `zip`, `link`, `video`)
  - `status` (`draft`, `published`, `archived`)
  - `accessPolicy`
  - `professionTags`
  - `themeTags`
  - `assetUrl`
- **Validation rules**:
  - Published downloadable resources must have a valid asset reference.
- **Relationships**:
  - Many-to-many with `Lesson`
  - One-to-many with `FavoriteResource`

### FavoriteResource

- **Purpose**: Member bookmarks for saved resources.
- **Key fields**:
  - `userId`
  - `resourceId`
  - `createdAt`
- **Relationships**:
  - Belongs to `User`
  - Belongs to `Resource`

### Event

- **Purpose**: Schedulable webinar, workshop, bootcamp, or coaching session.
- **Key fields**:
  - `id`
  - `title`
  - `slug`
  - `eventType` (`webinar`, `masterclass`, `workshop`, `bootcamp`, `coaching`)
  - `status` (`draft`, `published`, `closed`, `completed`, `cancelled`)
  - `accessPolicy` (`free`, `premium`, `offer_bound`, `paid`)
  - `startsAt`
  - `endsAt`
  - `capacity`
  - `locationType` (`virtual`, `physical`)
  - `locationValue`
  - `replayResourceId` (nullable)
- **Validation rules**:
  - Published events require a start time, capacity, and access policy.
  - `capacity` cannot be negative.
- **Relationships**:
  - One-to-many with `EventRegistration`

### EventRegistration

- **Purpose**: User participation record for an event.
- **Key fields**:
  - `id`
  - `eventId`
  - `userId`
  - `status` (`pending`, `confirmed`, `waitlisted`, `cancelled`, `attended`)
  - `sourceType` (`free_signup`, `premium_access`, `paid_offer`, `admin_added`)
  - `createdAt`
- **Validation rules**:
  - A user may only hold one active registration per event.
  - `confirmed` registrations must respect event capacity.
- **Relationships**:
  - Belongs to `Event`
  - Belongs to `User`

### PaymentTransaction

- **Purpose**: Record of a payment attempt or confirmation tied to an offer.
- **Key fields**:
  - `id`
  - `userId`
  - `offerId`
  - `providerName`
  - `providerReference`
  - `status` (`initiated`, `pending_confirmation`, `confirmed`, `failed`, `cancelled`, `refunded`)
  - `amount`
  - `currency`
  - `paymentMethodType` (`card`, `mobile_money`, `paypal`)
  - `couponId` (nullable)
  - `confirmedAt` (nullable)
  - `receiptUrl` (nullable)
- **Validation rules**:
  - `providerReference` must be unique per provider.
  - Entitlements are created or activated only when status becomes `confirmed`.
- **Relationships**:
  - Belongs to `User`
  - Belongs to `Offer`
  - May reference `Coupon`

### Coupon

- **Purpose**: Promotional pricing rule for offers.
- **Key fields**:
  - `id`
  - `code`
  - `discountType` (`percent`, `fixed_amount`)
  - `discountValue`
  - `validFrom`
  - `validUntil`
  - `maxRedemptions` (nullable)
  - `status`
- **Validation rules**:
  - Coupons cannot reduce a payable amount below zero.
- **Relationships**:
  - One-to-many with `CouponRedemption`

### CouponRedemption

- **Purpose**: Tracks coupon usage against a user or transaction.
- **Key fields**:
  - `id`
  - `couponId`
  - `userId`
  - `paymentTransactionId`
  - `redeemedAt`
- **Relationships**:
  - Belongs to `Coupon`
  - Belongs to `User`
  - Belongs to `PaymentTransaction`

### CertificatePolicy

- **Purpose**: Defines completion criteria for issuing a certificate.
- **Key fields**:
  - `id`
  - `courseId`
  - `requiresAllLessonsCompleted`
  - `minimumQuizScore` (nullable)
  - `status`
- **Relationships**:
  - Belongs to `Course`

### Certificate

- **Purpose**: Proof that a user validated a learning path.
- **Key fields**:
  - `id`
  - `userId`
  - `courseId`
  - `certificateNumber` (unique)
  - `verificationCode` (unique)
  - `status` (`issued`, `revoked`)
  - `issuedAt`
  - `pdfAssetUrl`
- **Validation rules**:
  - A certificate may only be issued if the linked policy conditions are met.
- **Relationships**:
  - Belongs to `User`
  - Belongs to `Course`

### BlogPost

- **Purpose**: SEO and editorial content for acquisition.
- **Key fields**:
  - `id`
  - `title`
  - `slug`
  - `status` (`draft`, `published`, `archived`)
  - `excerpt`
  - `body`
  - `authorUserId`
  - `coverImageUrl` (nullable)
  - `publishedAt` (nullable)
- **Relationships**:
  - Belongs to `User` as author

### SiteContent

- **Purpose**: Managed public-page sections such as hero, FAQ, testimonials, and pricing.
- **Key fields**:
  - `id`
  - `contentType` (`page`, `faq`, `testimonial`, `hero_section`, `pricing_section`)
  - `slug`
  - `status`
  - `title`
  - `body`
  - `audienceScope`
  - `sortOrder`
- **Relationships**:
  - Managed by admins

### Notification

- **Purpose**: Lifecycle communication record for email or in-app delivery.
- **Key fields**:
  - `id`
  - `userId`
  - `channel` (`email`, `in_app`)
  - `type` (`welcome`, `payment_confirmed`, `event_reminder`, `certificate_ready`, `content_published`, `module_unlocked`)
  - `status` (`queued`, `sent`, `read`, `failed`)
  - `payloadSummary`
  - `sentAt` (nullable)
  - `readAt` (nullable)
- **Relationships**:
  - Belongs to `User`

## Relationship Summary

- A `User` has one `Profile` and may have many `RoleAssignment` records.
- An `Offer` contains one or more `EntitlementRule` records.
- A confirmed `PaymentTransaction` may create one or more `Entitlement` records.
- A `Course` contains ordered `Module` records, and each `Module` contains
  ordered `Lesson` records.
- `LessonProgress` records connect a `User` to a `Lesson`.
- `Resource` records can appear independently in the library and can also be
  attached to `Lesson` records.
- An `Event` contains many `EventRegistration` records.
- A `Course` may define one `CertificatePolicy`, and a qualifying `User` can
  receive one `Certificate` per course completion.

## State Transitions

### User.status

- `pending_verification` -> `active`
- `active` -> `suspended`
- `suspended` -> `active`

### PaymentTransaction.status

- `initiated` -> `pending_confirmation`
- `pending_confirmation` -> `confirmed`
- `pending_confirmation` -> `failed`
- `pending_confirmation` -> `cancelled`
- `confirmed` -> `refunded`

### Entitlement.status

- `pending` -> `active`
- `active` -> `expired`
- `active` -> `revoked`

### LessonProgress.status

- `not_started` -> `in_progress`
- `in_progress` -> `completed`

### EventRegistration.status

- `pending` -> `confirmed`
- `pending` -> `waitlisted`
- `confirmed` -> `attended`
- `confirmed` -> `cancelled`
- `waitlisted` -> `confirmed`

### Certificate.status

- `issued` -> `revoked`

## MVP Integrity Rules

- Payment callbacks must be idempotent on `providerReference`.
- Entitlements are derived records and must be recomputable from payments,
  offers, and admin overrides.
- Admin suspensions override paid access until the user is reactivated.
- Event capacity checks occur at confirmation time, not only at initial request.
- Certificate issuance must be reproducible from course completion history and
  certificate policy rules.
