import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { upsertAdminResource, listAdminResources } from "@/lib/content/resource-admin-service";
import { resourceAdminSchema } from "@/lib/validation/admin";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse({ items: await listAdminResources() });
  });
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, resourceAdminSchema);
    const item = await upsertAdminResource(payload, session.user!.id);
    return jsonResponse({ item }, { status: 201 });
  });
}
