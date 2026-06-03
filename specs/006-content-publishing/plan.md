# Implementation Plan: Content Publishing and SEO Operations

**Branch**: `[006-content-publishing]` | **Date**: 2026-03-20 | **Spec**: [spec.md](D:\APP\Cercle1000\specs\006-content-publishing\spec.md)  
**Input**: Feature specification from `D:\APP\Cercle1000\specs\006-content-publishing\spec.md`

## Summary

Turn the existing placeholder content and blog capability into an admin-managed
publishing system that supports landing sections, featured promotion blocks,
blog scheduling, FAQs, testimonials, and page-level SEO metadata without
requiring developer changes for routine growth work.

## Technical Context

**Language/Version**: TypeScript 5.7+ on Node.js 22.12+  
**Primary Dependencies**: Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing admin and notification services, Vitest, Playwright  
**Storage**: PostgreSQL 16+ for publishing entries, editorial articles, featured placements, SEO metadata, and scheduling state  
**Testing**: Vitest for integration and contract coverage of publishing workflows, Playwright for admin and public critical flows  
**Target Platform**: Responsive web application with authenticated admin routes, public landing pages, and server-side API route handlers  
**Project Type**: Single full-stack web application extending the current production core  
**Performance Goals**: Admin publishing actions complete within 10 minutes for a routine update; public content changes appear within 5 minutes of a save or schedule transition; public blog and landing pages remain usable within 3 seconds on pilot traffic  
**Constraints**: Must preserve mobile-first public pages, keep admin workflows self-service, avoid a separate CMS dependency, validate publication windows safely, and reuse existing offers, courses, and events as featured references  
**Scale/Scope**: Pilot publishing scope for homepage and campaign pages, dozens of blog articles, dozens of FAQ and testimonial entries, and frequent weekly admin content updates

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate

- [x] Scope and success metrics clearly support a user or business outcome.
  The feature directly supports acquisition and conversion by letting the team
  publish public content and manage featured promotions without developer help.
- [x] Mobile-first critical journeys and low-friction usage have been considered.
  The highest-value journeys are mobile homepage comprehension and lightweight
  admin publishing tasks in the existing back office.
- [x] Access roles, gated content, and payment-linked entitlements are defined.
  Visitors consume public content, administrators manage publishing state, and
  featured premium content must only surface eligible public references.
- [x] Administrator workflows can operate the feature without routine code changes.
  Self-service content editing, scheduling, reordering, and SEO updates are the
  primary purpose of the feature.
- [x] Work is structured into independently testable user-story increments.
  Landing publishing, editorial workflow, and trust-content plus SEO management
  can be delivered and validated incrementally.

### Post-Design Gate

- [x] Scope and success metrics still map to concrete user and business outcomes.
  The design stays focused on admin-managed publishing and visitor-facing growth
  content rather than adding a separate CMS or campaign automation platform.
- [x] Mobile-first delivery is reflected in architecture and validation plans.
  Public routes stay in the existing Next.js app, with emphasis on homepage,
  blog, FAQ, and metadata behavior on mobile screens.
- [x] Trusted access and commerce integrity are enforced by the design.
  Featured blocks reference existing public offers, courses, and events instead
  of duplicating commerce state, reducing mismatch risk.
- [x] Admin-managed growth remains feasible without custom engineering.
  Publishing entries, blog posts, scheduling, and SEO records are all editable
  through the admin area and API routes.
- [x] Delivery remains incrementally testable.
  Each user story can be validated independently through one admin workflow and
  one public result path after shared publishing foundations are in place.

## Project Structure

### Documentation (this feature)

```text
specs/006-content-publishing/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   `-- openapi.yaml
`-- tasks.md
```

### Source Code (repository root)

```text
app/
|-- (admin)/
|   `-- admin/
|       |-- content/
|       |   `-- page.tsx
|       `-- blog/
|           `-- page.tsx
|-- (public)/
|   |-- page.tsx
|   |-- faq/
|   |   `-- page.tsx
|   `-- blog/
|       |-- page.tsx
|       `-- [slug]/
|           `-- page.tsx
`-- api/
    |-- admin/
    |   |-- content/
    |   |   |-- route.ts
    |   |   `-- [contentId]/
    |   |       `-- route.ts
    |   `-- blog/
    |       |-- route.ts
    |       `-- [postId]/
    |           `-- route.ts
    `-- blog/
        |-- route.ts
        `-- [slug]/
            `-- route.ts

components/
|-- admin/
|   `-- content/
`-- public/
    `-- content/

lib/
|-- admin/
|-- content/
|-- notifications/
`-- validation/

prisma/
|-- migrations/
|-- schema.prisma
`-- seed.ts

tests/
|-- contract/
|-- e2e/
`-- integration/
```

**Structure Decision**: Reuse the existing Next.js monolith and extend the
current `BlogPost` and `SiteContent` domain with publishing-specific services,
admin views, and public routes. This keeps content operations inside the
existing admin product while preserving access, revalidation, and public-site
rendering in one place.

## Complexity Tracking

No constitution violations are required for this plan. Complexity stays bounded
by extending the current content domain instead of integrating an external CMS
or a separate publishing service.
