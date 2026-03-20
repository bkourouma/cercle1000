import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listLibraryResources } from "@/lib/learning/course-repository";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    return jsonResponse({ items: await listLibraryResources(session.user!.id) });
  });
}
