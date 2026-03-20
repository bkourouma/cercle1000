import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { registerForEvent } from "@/lib/events/registration-service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ eventId: string }> }
) {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    const { eventId } = await context.params;
    const registration = await registerForEvent(session.user!.id, eventId);
    return jsonResponse(registration, { status: 201 });
  });
}
