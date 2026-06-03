import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import {
  listTrainingSupports,
  upsertTrainingSupport
} from "@/lib/content/training-support-admin-service";
import { trainingSupportAdminSchema } from "@/lib/validation/admin";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse({ items: await listTrainingSupports() });
  });
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, trainingSupportAdminSchema);
    const item = await upsertTrainingSupport(payload, session.user!.id);
    return jsonResponse({ item }, { status: 201 });
  });
}
