import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { authenticateCredentials } from "@/lib/auth/user-service";
import { loginSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, loginSchema);
    const user = await authenticateCredentials(payload);
    return jsonResponse(user);
  });
}
