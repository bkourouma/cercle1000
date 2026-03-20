import { jsonResponse, withRouteHandler } from "@/lib/api";
import { auth } from "@/auth";
import { listEvents } from "@/lib/events/registration-service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await auth();
    return jsonResponse({ items: await listEvents(session?.user?.id) });
  });
}
