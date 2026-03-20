import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { applyReferralAdjustment } from "@/lib/referrals/adjustment-service";
import { referralAdjustmentSchema } from "@/lib/validation/referrals";

type Params = {
  params: Promise<{
    referralId: string;
  }>;
};

export async function POST(request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const { referralId } = await context.params;
    const payload = await parseJson(request, referralAdjustmentSchema);
    const item = await applyReferralAdjustment({
      actionType: payload.actionType,
      actorUserId: session.user!.id,
      reason: payload.reason,
      referralId,
      targetRewardId: payload.targetRewardId,
      targetType: payload.targetType
    });
    return jsonResponse({ item }, { status: 201 });
  });
}
