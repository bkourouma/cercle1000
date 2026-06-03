# Quickstart: Content Publishing and SEO Operations

## Goal

Validate that administrators can manage public landing content, schedule blog
content, maintain FAQs and testimonials, and update SEO metadata without code
changes, while visitors see the correct public output.

## Prerequisites

- Seeded administrator account
- Local database configured and seeded
- Existing public routes available locally
- Publishing routes available locally at `/admin/content`, `/admin/blog`, `/`,
  `/faq`, and `/blog`

## Scenario 1: Publish a homepage section and featured block

1. Sign in as an administrator.
2. Open the admin content area.
3. Create or edit a homepage section with a live status and placement.
4. Assign a featured offer, course, or event to a public featured block.
5. Save the update.
6. Open the public homepage and confirm the new content appears in the intended
   order.

## Scenario 2: Run a blog scheduling workflow

1. Sign in as an administrator.
2. Open the blog administration area.
3. Create a draft article with excerpt, body, and SEO metadata.
4. Set a publication window.
5. Confirm the article is visible in admin with the correct state.
6. Open the public blog listing and confirm the article appears only when the
   publication window is active.

## Scenario 3: Update FAQs, testimonials, and page SEO

1. Sign in as an administrator.
2. Publish one FAQ item and one testimonial.
3. Update SEO settings for a public page.
4. Open the public FAQ or landing page.
5. Confirm the FAQ and testimonial render in the expected order.
6. Confirm the page exposes the updated metadata.

## Suggested Validation Commands

```bash
npx prisma db push
npx prisma generate
npm run prisma:seed
npm run lint
npx tsc --noEmit
npm run test:integration
npm run test:contract
npm run test:ci
npm run build
```
