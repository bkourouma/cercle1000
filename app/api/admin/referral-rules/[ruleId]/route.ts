import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { updateReferralRule } from "@/lib/referrals/rule-admin-service";
import { referralRuleUpdateSchema } from "@/lib/validation/referrals";

type Params = {
  params: Promise<{
    ruleId: string;
  }>;
};

export async function PATCH(request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const { ruleId } = await context.params;
    const payload = await parseJson(request, referralRuleUpdateSchema);
    const item = await updateReferralRule(ruleId, payload, session.user!.id);
    return jsonResponse({ item });
  });
}
