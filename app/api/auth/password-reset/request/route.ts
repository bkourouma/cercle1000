import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { createPasswordResetRequest } from "@/lib/auth/user-service";
import { passwordResetRequestSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, passwordResetRequestSchema);
    return jsonResponse(
      await createPasswordResetRequest(payload, {
        baseUrl: new URL(request.url).origin
      }),
      { status: 202 }
    );
  });
}
