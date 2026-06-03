# Data Model: Content Publishing and SEO Operations

## PublishingEntry

- **Purpose**: Represents a managed public content item such as a homepage
  section, campaign block, FAQ entry, or testimonial.
- **Key fields**:
  - `id`
  - `contentType`
  - `slug`
  - `title`
  - `body`
  - `audienceScope`
  - `status`
  - `sortOrder`
  - `publishStartsAt`
  - `publishEndsAt`
  - `placementKey`
  - `summary`
  - `ctaLabel`
  - `ctaHref`
- **Relationships**:
  - can own one `SeoProfile`
  - can have many `FeaturedPlacementItem` records
- **Validation rules**:
  - `slug` must remain unique
  - `publishEndsAt` cannot be earlier than `publishStartsAt`
  - `sortOrder` must be stable within one placement
  - published entries require a non-empty `title` and `body` or structured
    CTA content appropriate to the type

## EditorialArticle

- **Purpose**: Represents a blog post managed through a draft, scheduled,
  published, or archived editorial workflow.
- **Key fields**:
  - `id`
  - `title`
  - `slug`
  - `excerpt`
  - `body`
  - `coverImageUrl`
  - `status`
  - `authorUserId`
  - `publishStartsAt`
  - `publishEndsAt`
  - `publishedAt`
  - `archivedAt`
- **Relationships**:
  - belongs to `User` as author
  - owns one `SeoProfile`
- **Validation rules**:
  - `slug` must remain unique
  - `excerpt` is required for public publishing
  - `publishEndsAt` cannot be earlier than `publishStartsAt`
  - archived content cannot stay in public listings

## SeoProfile

- **Purpose**: Stores configurable search and sharing metadata for a page or
  article.
- **Key fields**:
  - `id`
  - `targetType`
  - `targetId`
  - `metaTitle`
  - `metaDescription`
  - `canonicalPath`
  - `shareTitle`
  - `shareDescription`
  - `shareImageUrl`
- **Relationships**:
  - belongs to either `PublishingEntry` or `EditorialArticle`
- **Validation rules**:
  - one SEO profile per target
  - title and description lengths should remain within manageable editorial
    limits for search previews
  - `canonicalPath` must resolve to a public route in the application

## FeaturedPlacement

- **Purpose**: Represents a named public placement such as homepage hero
  highlights, featured offers, or learning spotlights.
- **Key fields**:
  - `id`
  - `placementKey`
  - `title`
  - `status`
  - `publishStartsAt`
  - `publishEndsAt`
- **Relationships**:
  - has many `FeaturedPlacementItem` records
- **Validation rules**:
  - `placementKey` must remain unique
  - active placements must reference at least one eligible item

## FeaturedPlacementItem

- **Purpose**: Connects one featured placement to a referenced offer, course,
  event, or editorial content item in a controlled order.
- **Key fields**:
  - `id`
  - `placementId`
  - `referenceType`
  - `referenceId`
  - `sortOrder`
  - `labelOverride`
- **Relationships**:
  - belongs to `FeaturedPlacement`
- **Validation rules**:
  - referenced items must still be publicly displayable
  - `sortOrder` must remain unique within a placement
