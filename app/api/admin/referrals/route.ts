import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { getReferralAdminReport } from "@/lib/referrals/reporting-service";
import { referralReportQuerySchema } from "@/lib/validation/referrals";

export async function GET(request: Request) {
  return withRouteHandler(async () => {
    await requireSession("admin");
    const query = referralReportQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams.entries())
    );
    return jsonResponse(await getReferralAdminReport(query));
  });
}
