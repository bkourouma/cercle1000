# Cercle1000 Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-20

## Active Technologies
- TypeScript 5.4+ on Node.js 22.12+ + Next.js App Router, React, Prisma ORM, Auth.js, PostgreSQL driver, password hashing library, payment provider SDK for card and Mobile Money, transactional email SDK, Vitest, Playwright (002-production-platform-core)
- PostgreSQL 16+ for application data; object storage for downloadable resources and generated certificate files (002-production-platform-core)
- TypeScript 5.7+ on Node.js 22.12+ + Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing notification services, Vitest, Playwright (003-referral-program)
- PostgreSQL 16+ for referral, payment, reward, and audit records (003-referral-program)
- PostgreSQL 16+ for community discussions, tags, moderation history, and notification references (004-member-community)
- PostgreSQL 16+ for event, registration, attendance, replay, and audit records (005-member-events)
- TypeScript 5.7+ on Node.js 22.12+ + Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing admin and notification services, Vitest, Playwright (006-content-publishing)
- PostgreSQL 16+ for publishing entries, editorial articles, featured placements, SEO metadata, and scheduling state (006-content-publishing)

- TypeScript 5.4+ on Node.js 22.12+ + Next.js App Router, React, Prisma ORM, Auth.js, PostgreSQL driver, payment provider SDK selected for card + Mobile Money coverage, transactional email provider SDK (001-cercle-platform-mvp)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

npm test; npm run lint

## Code Style

TypeScript 5.4+ on Node.js 22.12+: Follow standard conventions

## Recent Changes
- 006-content-publishing: Added TypeScript 5.7+ on Node.js 22.12+ + Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing admin and notification services, Vitest, Playwright
- 005-member-events: Added TypeScript 5.7+ on Node.js 22.12+ + Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing notification services, Vitest, Playwright
- 004-member-community: Added TypeScript 5.7+ on Node.js 22.12+ + Next.js App Router, React 19, Prisma ORM 6, Auth.js, Zod, existing notification services, Vitest, Playwright


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
