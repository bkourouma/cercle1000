import { withRouteHandler, jsonResponse } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listAdminUsers } from "@/lib/admin/user-admin-service";

export async function GET(request: Request) {
  return withRouteHandler(async () => {
    await requireSession("admin");

    const { searchParams } = new URL(request.url);
    const items = await listAdminUsers(searchParams.get("search") ?? undefined);
    return jsonResponse({ items });
  });
}
