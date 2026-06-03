# Research: Content Publishing and SEO Operations

## Decision 1: Extend the existing `SiteContent` and `BlogPost` domain instead of introducing a separate CMS

- **Decision**: Build the feature by evolving the current Prisma-backed content
  models and admin flows already present in the product.
- **Rationale**: The repo already has `SiteContent`, `BlogPost`, and skeletal
  admin pages. Extending them is the shortest path to self-service publishing
  while preserving existing auth, routing, and deployment behavior.
- **Alternatives considered**:
  - Add a headless CMS immediately: rejected because it adds operational
    overhead and splits ownership across systems before the in-product workflow
    is mature.
  - Keep content embedded in code: rejected because the product goal is
    admin-managed growth without routine developer involvement.

## Decision 2: Model publication windows explicitly for managed content and articles

- **Decision**: Add publish-at and expire-at style scheduling to the managed
  content and blog domain rather than using status alone.
- **Rationale**: Scheduled campaigns and editorial workflows need time-based
  visibility, and explicit windows are easier to validate and reason about than
  overloaded manual status toggles.
- **Alternatives considered**:
  - Draft and published states only: rejected because the feature requires
    scheduled publish and unpublish behavior.
  - External scheduler-first automation: rejected because the MVP can evaluate
    visibility within the application lifecycle and admin workflows.

## Decision 3: Store SEO metadata in a dedicated profile tied to a page or article

- **Decision**: Introduce a focused SEO record for page-level and article-level
  metadata rather than overloading content bodies with metadata fields.
- **Rationale**: SEO concerns apply across content types and need predictable
  fallbacks, which is clearer when modeled as a reusable record.
- **Alternatives considered**:
  - Duplicate SEO fields onto every content model: rejected because it creates
    repetitive validation and makes cross-page defaults harder to maintain.
  - Hardcode SEO in route files: rejected because it violates the admin-managed
    growth principle of the constitution.

## Decision 4: Represent featured blocks as ordered publishing records that reference existing public entities

- **Decision**: Use managed featured placements that point to existing offers,
  courses, events, or editorial items rather than duplicating promotional data.
- **Rationale**: Featured content is presentation logic, not a second source of
  truth for products or events. Referencing existing entities keeps public state
  consistent and lowers maintenance cost.
- **Alternatives considered**:
  - Copy content snapshots into homepage records: rejected because snapshots go
    stale when source offers or events change.
  - Render all active offers or events automatically: rejected because the team
    needs editorial control over placement and order.

## Decision 5: Reuse existing admin notifications and cache revalidation for publishing operations

- **Decision**: Use current notification and path revalidation patterns to make
  publishing actions visible quickly after save or schedule changes.
- **Rationale**: The platform already relies on revalidation and in-app admin
  feedback. Reusing that approach keeps implementation small and operationally
  familiar.
- **Alternatives considered**:
  - Add a brand-new publishing job system now: rejected because it increases
    complexity without being required for the first release.
  - No operational feedback: rejected because admins need confidence that
    public pages actually changed.
