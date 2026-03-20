import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { getAdminCommunityReport } from "@/lib/community/admin-reporting-service";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse(await getAdminCommunityReport());
  });
}
