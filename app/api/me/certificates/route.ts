import { jsonResponse, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listCertificatesForUser } from "@/lib/learning/certificate-service";

export async function GET() {
  return withRouteHandler(async () => {
    const session = await requireSession("member_free");
    return jsonResponse({ items: await listCertificatesForUser(session.user!.id) });
  });
}
