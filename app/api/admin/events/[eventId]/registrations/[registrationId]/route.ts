import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { updateRegistrationStatus } from "@/lib/events/roster-service";
import { rosterUpdateSchema } from "@/lib/validation/events";

type Params = {
  params: Promise<{
    eventId: string;
    registrationId: string;
  }>;
};

export async function PATCH(request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const { eventId, registrationId } = await context.params;
    const payload = await parseJson(request, rosterUpdateSchema);
    return jsonResponse({
      item: await updateRegistrationStatus({
        actorUserId: session.user!.id,
        eventId,
        reason: payload.reason,
        registrationId,
        status: payload.status
      })
    });
  });
}
