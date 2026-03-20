import { z } from "zod";

export const profileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  country: z.string().min(1).optional(),
  phone: z.string().optional(),
  profession: z.string().min(1).optional(),
  aiLevel: z.string().min(1).optional(),
  primaryGoal: z.string().min(1).optional(),
  preferredLanguage: z.string().min(1).optional()
});
