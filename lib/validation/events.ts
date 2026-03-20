import { z } from "zod";

const optionalIsoDateSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => !value || !Number.isNaN(Date.parse(value)), "Invalid date value");

export const eventAdminSchema = z.object({
  accessPolicy: z.string().trim().min(1),
  agendaEntries: z.string().trim().default(""),
  capacity: z.coerce.number().int().positive(),
  description: z.string().trim().min(1),
  endsAt: optionalIsoDateSchema,
  eventType: z.string().trim().min(1),
  locationType: z.string().trim().min(1),
  locationValue: z.string().trim().min(1),
  registrationClosesAt: optionalIsoDateSchema,
  registrationOpensAt: optionalIsoDateSchema,
  replayUrl: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  slug: z.string().trim().min(1),
  speakerEntries: z.string().trim().default(""),
  startsAt: z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date value"),
  status: z.enum(["draft", "published", "archived"]),
  summary: z.string().trim().min(1),
  title: z.string().trim().min(1)
});

export const eventOperationsSchema = z.object({
  capacity: z.coerce.number().int().positive().optional(),
  registrationClosesAt: optionalIsoDateSchema,
  registrationOpensAt: optionalIsoDateSchema,
  replayUrl: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  status: z.enum(["draft", "published", "archived"]).optional()
});

export const eventOperationsApiSchema = eventOperationsSchema.extend({
  reason: z.string().trim().min(3)
});

export const rosterUpdateSchema = z.object({
  reason: z.string().trim().min(3),
  status: z.enum(["confirmed", "waitlisted", "cancelled", "attended", "missed"])
});

export type EventAdminInput = z.infer<typeof eventAdminSchema>;
export type EventOperationsInput = z.infer<typeof eventOperationsSchema>;
export type EventOperationsApiInput = z.infer<typeof eventOperationsApiSchema>;
export type RosterUpdateInput = z.infer<typeof rosterUpdateSchema>;
