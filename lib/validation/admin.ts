import { z } from "zod";
export { eventAdminSchema } from "@/lib/validation/events";
export type { EventAdminInput } from "@/lib/validation/events";

function checkboxField() {
  return z.preprocess(
    (value) => value === true || value === "true" || value === "on" || value === 1 || value === "1",
    z.boolean()
  );
}

function optionalStringField() {
  return z.preprocess((value) => {
    if (typeof value !== "string") {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }, z.string().min(1).optional());
}

function tagListField() {
  return z.preprocess((value) => {
    if (typeof value !== "string") {
      return "";
    }

    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .join(",");
  }, z.string());
}

function optionalIntegerField() {
  return z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  }, z.coerce.number().int().min(0).optional());
}

function optionalDateField() {
  return z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  }, z.coerce.date().optional());
}

export const siteContentAdminSchema = z.object({
  audienceScope: z.string().min(1),
  body: z.string().min(1),
  contentType: z.string().min(1),
  slug: z.string().min(1),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.enum(["draft", "published", "archived"]),
  title: z.string().min(1)
});

export const courseAdminSchema = z.object({
  accessPolicy: z.string().min(1),
  audienceProfessionTags: z.string().min(1),
  level: z.string().min(1),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]),
  summary: z.string().min(1),
  title: z.string().min(1)
});

export const trainingSupportAdminSchema = z.object({
  accessScope: z.enum(["free", "member", "premium"]),
  assetUrl: z.string().min(1),
  description: optionalStringField(),
  durationSeconds: optionalIntegerField(),
  professionTags: z.string().min(1),
  publishedAt: z.coerce.date(),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]),
  supportKind: z.enum(["pdf", "powerpoint"]),
  themeTags: z.string().min(1),
  thumbnailUrl: optionalStringField(),
  title: z.string().min(1)
});

export const moduleAdminSchema = z.object({
  courseSlug: z.string().min(1),
  orderIndex: z.coerce.number().int().min(0),
  status: z.enum(["draft", "published", "archived"]),
  title: z.string().min(1),
  unlockPolicy: z.string().min(1)
});

export const lessonAdminSchema = z.object({
  contentBody: optionalStringField(),
  courseSlug: z.string().min(1),
  estimatedMinutes: z.coerce.number().int().min(0),
  isFreePreview: checkboxField(),
  lessonType: z.string().min(1),
  moduleOrderIndex: z.coerce.number().int().min(0),
  orderIndex: z.coerce.number().int().min(0),
  resourceSlugs: optionalStringField(),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]),
  supportSlugs: optionalStringField(),
  title: z.string().min(1),
  videoAssetUrl: optionalStringField()
});

export const curriculumItemAdminSchema = z.object({
  contentBody: optionalStringField(),
  courseSlug: z.string().min(1),
  estimatedMinutes: optionalIntegerField().default(0),
  itemType: z.enum(["video", "resource", "support", "content"]),
  orderIndex: z.coerce.number().int().min(0),
  resourceSlug: optionalStringField(),
  siteContentSlug: optionalStringField(),
  status: z.enum(["draft", "published", "archived"]),
  supportSlug: optionalStringField(),
  title: optionalStringField(),
  videoId: optionalStringField()
});

export const curriculumItemOrderSchema = z.object({
  lessonId: z.string().min(1),
  orderIndex: z.coerce.number().int().min(0)
});

export const resourceAdminSchema = z.object({
  accessPolicy: z.string().min(1),
  assetUrl: optionalStringField(),
  contentBody: optionalStringField(),
  deliveryMode: z.enum(["text", "file", "link"]).default("link"),
  description: optionalStringField(),
  format: z.enum(["text", "txt", "pdf", "word", "powerpoint", "link"]).default("link"),
  professionTags: tagListField(),
  resourceId: optionalStringField(),
  resourceType: z.string().min(1),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]),
  themeTags: tagListField(),
  title: z.string().min(1)
});

export const blogPostAdminSchema = z.object({
  blogPostId: optionalStringField(),
  body: z.string().min(1),
  coverImageUrl: optionalStringField(),
  excerpt: z.string().min(1),
  isSentAsNewsletter: checkboxField(),
  publishedAt: optionalDateField(),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]),
  tags: tagListField(),
  title: z.string().min(1)
});

export const offerAdminSchema = z.object({
  billingInterval: z.string().optional(),
  description: z.string().min(1),
  launchCountryScope: z.string().min(1),
  name: z.string().min(1),
  offerType: z.string().min(1),
  priceAmount: z.coerce.number().nonnegative(),
  priceCurrency: z.string().min(1),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"])
});

export type SiteContentAdminInput = z.infer<typeof siteContentAdminSchema>;
export type CourseAdminInput = z.infer<typeof courseAdminSchema>;
export type CurriculumItemAdminInput = z.infer<typeof curriculumItemAdminSchema>;
export type CurriculumItemOrderInput = z.infer<typeof curriculumItemOrderSchema>;
export type TrainingSupportAdminInput = z.infer<typeof trainingSupportAdminSchema>;
export type ModuleAdminInput = z.infer<typeof moduleAdminSchema>;
export type LessonAdminInput = z.infer<typeof lessonAdminSchema>;
export type ResourceAdminInput = z.infer<typeof resourceAdminSchema>;
export type BlogPostAdminInput = z.infer<typeof blogPostAdminSchema>;
export type OfferAdminInput = z.infer<typeof offerAdminSchema>;
