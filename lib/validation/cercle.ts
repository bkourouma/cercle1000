// Existing dependencies reused: Zod validation already used by route handlers.
import { z } from "zod";

export const newsletterSubscribeSchema = z.object({
  email: z.string().email(),
  name: z.preprocess(
    (value) => (value === null ? undefined : value),
    z.string().trim().max(120).optional()
  ),
  consent: z.coerce.boolean().refine(Boolean, {
    message: "Le consentement est obligatoire pour recevoir la newsletter."
  })
});

export const applicationSchema = z.object({
  firstName: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  email: z.string().email(),
  country: z.string().trim().min(2),
  city: z.string().trim().min(2),
  profession: z.string().trim().min(2),
  educationLevel: z.string().trim().min(2),
  motivation: z.string().trim().min(40),
  usagePlan: z.string().trim().min(40),
  communityImpact: z.string().trim().min(40)
});

export const applicationReviewSchema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
  reviewNote: z.string().trim().max(600).optional().or(z.literal(""))
});

export const videoProgressSchema = z.object({
  progressPercent: z.coerce.number().int().min(0).max(100),
  status: z.enum(["not_started", "in_progress", "completed"]).optional()
});

export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ApplicationReviewInput = z.infer<typeof applicationReviewSchema>;
export type VideoProgressInput = z.infer<typeof videoProgressSchema>;
