import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { createCheckoutSession } from "@/lib/billing/checkout-service";
import { requireSession } from "@/lib/auth/server-auth";
import { checkoutSchema } from "@/lib/validation/commerce";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const payload = await parseJson(request, checkoutSchema);
    const checkout = await createCheckoutSession(session.user!.id, payload);
    return jsonResponse(checkout, { status: 201 });
  });
}
