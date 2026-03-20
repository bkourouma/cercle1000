import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listAdminEvents, upsertAdminEvent } from "@/lib/events/event-admin-service";
import { eventAdminSchema } from "@/lib/validation/admin";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse({ items: await listAdminEvents() });
  });
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, eventAdminSchema);
    const item = await upsertAdminEvent(payload, session.user!.id);
    return jsonResponse({ item }, { status: 201 });
  });
}
