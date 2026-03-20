import { z } from "zod";

export const lessonCompletionSchema = z.object({
  lessonId: z.string().min(1)
});

export const courseQuerySchema = z.object({
  level: z.string().optional(),
  profession: z.string().optional(),
  theme: z.string().optional(),
  access: z.enum(["free", "premium", "offer_bound"]).optional()
});
