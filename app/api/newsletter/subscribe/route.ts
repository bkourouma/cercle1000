// Existing dependencies reused: Next.js route handlers, Zod parsing, Prisma newsletter service.
import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { subscribeToNewsletter } from "@/lib/newsletter/service";
import { assertRateLimit, rateLimitKey } from "@/lib/rate-limit";
import { newsletterSubscribeSchema } from "@/lib/validation/cercle";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    assertRateLimit(rateLimitKey(request, "newsletter"), 5, 10 * 60 * 1000);
    const payload = await parseJson(request, newsletterSubscribeSchema);
    const subscription = await subscribeToNewsletter(payload, {
      referrer: request.headers.get("referer") ?? new URL(request.url).origin
    });

    return jsonResponse(
      {
        message: subscription.message,
        subscription
      },
      { status: 201 }
    );
  });
}
