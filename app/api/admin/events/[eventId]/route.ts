import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { updateAdminEventOperations } from "@/lib/events/event-admin-service";
import { eventOperationsApiSchema } from "@/lib/validation/events";

type Params = {
  params: Promise<{
    eventId: string;
  }>;
};

export async function PATCH(request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const { eventId } = await context.params;
    const payload = await parseJson(request, eventOperationsApiSchema);
    return jsonResponse({
      item: await updateAdminEventOperations(eventId, payload, session.user!.id)
    });
  });
}
