import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { attachReferralToNewUser } from "@/lib/referrals/attribution-service";
import { referralAttributionSchema } from "@/lib/validation/referrals";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, referralAttributionSchema);
    const attribution = await attachReferralToNewUser({
      captureContext: payload.captureContext,
      capturedFrom: payload.capturedFrom,
      referralCode: payload.referralCode,
      referredUserId: payload.referredUserId
    });

    return jsonResponse(attribution, { status: 201 });
  });
}
