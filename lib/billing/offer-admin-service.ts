import { db } from "@/lib/db";
import { queueNotification } from "@/lib/notifications/service";
import type { OfferAdminInput } from "@/lib/validation/admin";

export async function listAdminOffers() {
  return db.offer.findMany({
    orderBy: [{ name: "asc" }]
  });
}

export async function upsertAdminOffer(input: OfferAdminInput, actorUserId: string) {
  const offer = await db.offer.upsert({
    where: { slug: input.slug },
    update: {
      billingInterval: input.billingInterval,
      description: input.description,
      launchCountryScope: input.launchCountryScope,
      name: input.name,
      offerType: input.offerType,
      priceAmount: input.priceAmount.toString(),
      priceCurrency: input.priceCurrency,
      status: input.status
    },
    create: {
      billingInterval: input.billingInterval,
      description: input.description,
      launchCountryScope: input.launchCountryScope,
      name: input.name,
      offerType: input.offerType,
      priceAmount: input.priceAmount.toString(),
      priceCurrency: input.priceCurrency,
      slug: input.slug,
      status: input.status
    }
  });

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_offer_saved",
    payloadSummary: `Offre enregistrée: ${offer.name}`
  });

  return offer;
}
