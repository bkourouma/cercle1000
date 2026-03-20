import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listReferralRules, upsertReferralRule } from "@/lib/referrals/rule-admin-service";
import { referralRuleSchema } from "@/lib/validation/referrals";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse({ items: await listReferralRules() });
  });
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, referralRuleSchema);
    const item = await upsertReferralRule(payload, session.user!.id);
    return jsonResponse({ item }, { status: 201 });
  });
}
