import { z } from "zod";

export const checkoutSchema = z.object({
  offerId: z.string().min(1),
  couponCode: z.string().optional(),
  paymentMethodType: z.enum(["card", "mobile_money"]).default("mobile_money")
});

export const adminAccessSchema = z.object({
  primaryRole: z.string().optional(),
  status: z.string().optional(),
  addEntitlement: z
    .object({
      resourceScope: z.string(),
      resourceId: z.string(),
      endsAt: z.string().datetime().optional()
    })
    .optional()
});
