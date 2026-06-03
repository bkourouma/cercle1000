import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { registerUser } from "@/lib/auth/user-service";
import { registerSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, registerSchema);
    const user = await registerUser(payload, {
      baseUrl: new URL(request.url).origin
    });
    return jsonResponse(user, { status: 201 });
  });
}
