import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { processProviderWebhook } from "@/lib/billing/webhook-handler";
import { z } from "zod";

const providerEventSchema = z.object({
  paymentMethodType: z.enum(["card", "mobile_money"]).optional(),
  providerReference: z.string().min(1),
  signature: z.string().optional(),
  status: z.enum(["confirmed", "failed", "cancelled", "refunded"])
});

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, providerEventSchema);
    const result = await processProviderWebhook(payload);

    if (result.duplicate) {
      return jsonResponse(result, { status: 409 });
    }

    return jsonResponse(result, { status: 202 });
  });
}
