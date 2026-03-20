import { auth } from "@/auth";
import { jsonResponse, withRouteHandler } from "@/lib/api";
import { UnauthorizedError } from "@/lib/errors";
import { getCurrentProfile, updateCurrentProfile } from "@/lib/auth/user-service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await auth();

    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    return jsonResponse(await getCurrentProfile(session.user.id));
  });
}

export async function PATCH(request: Request) {
  return withRouteHandler(async () => {
    const session = await auth();

    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    return jsonResponse(await updateCurrentProfile(session.user.id, await request.json()));
  });
}
