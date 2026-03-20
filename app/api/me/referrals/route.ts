import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { getMemberReferralDashboard } from "@/lib/referrals/dashboard-service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    return jsonResponse(await getMemberReferralDashboard(session.user!.id));
  });
}
