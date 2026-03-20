import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { resetPassword } from "@/lib/auth/user-service";
import { passwordResetConfirmSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, passwordResetConfirmSchema);
    return jsonResponse(await resetPassword(payload));
  });
}
