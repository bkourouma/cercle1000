import { z } from "zod";

const emptyStringToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const referralResolveSchema = z.object({
  referralCode: z.string().trim().min(4).max(32),
  source: z.string().trim().min(1).default("share_link")
});

export const referralAttributionSchema = z.object({
  referralCode: z.string().trim().min(4).max(32),
  referredUserId: z.string().trim().min(1),
  capturedFrom: z.string().trim().min(1).default("signup"),
  captureContext: z.string().trim().min(1).optional()
});

export const referralRuleSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
  eligibleOfferScope: z.preprocess(
    emptyStringToUndefined,
    z.string().trim().min(1).default("*")
  ),
  effectiveFrom: z.string().datetime().optional(),
  effectiveTo: z.string().datetime().optional(),
  referrerBenefitType: z.string().trim().min(1),
  referrerBenefitValue: z.string().trim().min(1),
  referredBenefitType: z.string().trim().min(1),
  referredBenefitValue: z.string().trim().min(1),
  reversalPolicy: z.preprocess(
    emptyStringToUndefined,
    z.string().trim().min(1).default("revoke_on_refund")
  )
});

export const referralRuleUpdateSchema = referralRuleSchema.partial().extend({
  status: z.enum(["draft", "active", "archived"]).optional()
});

export const referralReportQuerySchema = z.object({
  status: z.enum(["pending_qualification", "qualified", "cancelled", "revoked"]).optional(),
  rewardStatus: z.enum(["pending", "granted", "used", "cancelled", "revoked"]).optional(),
  referrerId: z.string().trim().min(1).optional(),
  from: z.string().date().optional(),
  to: z.string().date().optional()
});

export const referralAdjustmentSchema = z.object({
  targetType: z.enum(["referral", "reward"]),
  targetRewardId: z.string().trim().min(1).optional(),
  actionType: z.enum(["approve", "grant", "cancel", "revoke", "restore"]),
  reason: z.string().trim().min(5)
});

export type ReferralResolveInput = z.infer<typeof referralResolveSchema>;
export type ReferralAttributionInput = z.infer<typeof referralAttributionSchema>;
export type ReferralRuleInput = z.infer<typeof referralRuleSchema>;
export type ReferralRuleUpdateInput = z.infer<typeof referralRuleUpdateSchema>;
export type ReferralReportQuery = z.infer<typeof referralReportQuerySchema>;
export type ReferralAdjustmentInput = z.infer<typeof referralAdjustmentSchema>;
