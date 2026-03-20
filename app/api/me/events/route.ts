import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { getMemberRegistrations } from "@/lib/events/registration-service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    return jsonResponse({ items: await getMemberRegistrations(session.user!.id) });
  });
}
