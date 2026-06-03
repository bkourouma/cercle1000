// Existing dependencies reused: Next.js route handlers, Zod parsing, Prisma application service.
import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { submitApplication } from "@/lib/applications/service";
import { assertRateLimit, rateLimitKey } from "@/lib/rate-limit";
import { applicationSchema } from "@/lib/validation/cercle";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    assertRateLimit(rateLimitKey(request, "application"), 3, 30 * 60 * 1000);
    const payload = await parseJson(request, applicationSchema);
    const application = await submitApplication(payload);

    return jsonResponse(
      {
        applicationId: application.id,
        message:
          "Votre candidature est en cours d'examen. Nous revenons vers vous dans les 7 jours."
      },
      { status: 201 }
    );
  });
}
