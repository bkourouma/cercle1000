import { z } from "zod";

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

export const resourceAdminSchema = z.object({
  accessPolicy: z.string().min(1),
  assetUrl: z.string().min(1),
  format: z.string().min(1),
  professionTags: z.string().min(1),
  resourceType: z.string().min(1),
  slug: z.string().min(1),
  status: z.enum(["draft", "published", "archived"]),
  themeTags: z.string().min(1),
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

export const eventAdminSchema = z.object({
  accessPolicy: z.string().min(1),
  capacity: z.coerce.number().int().positive(),
  endsAt: z.string().datetime().optional(),
  eventType: z.string().min(1),
  locationType: z.string().min(1),
  locationValue: z.string().min(1),
  slug: z.string().min(1),
  startsAt: z.string().datetime(),
  status: z.enum(["draft", "published", "archived"]),
  title: z.string().min(1)
});

export type SiteContentAdminInput = z.infer<typeof siteContentAdminSchema>;
export type CourseAdminInput = z.infer<typeof courseAdminSchema>;
export type ResourceAdminInput = z.infer<typeof resourceAdminSchema>;
export type OfferAdminInput = z.infer<typeof offerAdminSchema>;
export type EventAdminInput = z.infer<typeof eventAdminSchema>;
