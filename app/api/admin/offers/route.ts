import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { requireSession } from "@/lib/auth/server-auth";
import { listAdminOffers, upsertAdminOffer } from "@/lib/billing/offer-admin-service";
import { offerAdminSchema } from "@/lib/validation/admin";

export async function GET() {
  return withRouteHandler(async () => {
    await requireSession("admin");
    return jsonResponse({ items: await listAdminOffers() });
  });
}

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const session = await requireSession("admin");
    const payload = await parseJson(request, offerAdminSchema);
    const item = await upsertAdminOffer(payload, session.user!.id);
    return jsonResponse({ item }, { status: 201 });
  });
}
