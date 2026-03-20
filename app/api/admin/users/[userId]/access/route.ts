import { parseJson, withRouteHandler, jsonResponse } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { updateUserAccess } from "@/lib/admin/user-admin-service";
import { adminAccessSchema } from "@/lib/validation/commerce";

export async function PATCH(request: Request, context: { params: Promise<{ userId: string }> }) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, adminAccessSchema);
    const { userId } = await context.params;

    const updated = await updateUserAccess(userId, payload, session.user!.id);
    return jsonResponse({ updated: true, user: updated });
  });
}
