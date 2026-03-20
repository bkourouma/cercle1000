import { jsonResponse, withRouteHandler } from "@/lib/api";
import { listOffers } from "@/lib/billing/offer-service";

export async function GET() {
  return withRouteHandler(async () => jsonResponse({ items: await listOffers() }));
}
