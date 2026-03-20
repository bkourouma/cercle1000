import { auth } from "@/auth";
import { jsonResponse, withRouteHandler } from "@/lib/api";
import { getEventDetailByIdForUser } from "@/lib/events/event-detail-service";

type Params = {
  params: Promise<{
    eventId: string;
  }>;
};

export async function GET(_request: Request, context: Params) {
  return withRouteHandler(async () => {
    const session = await auth();
    const { eventId } = await context.params;
    return jsonResponse(await getEventDetailByIdForUser(eventId, session?.user?.id));
  });
}
