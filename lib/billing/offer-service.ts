import { db } from "@/lib/db";

export async function listOffers() {
  let offers;

  try {
    offers = await db.offer.findMany({
      where: { status: "published" },
      orderBy: [{ priceAmount: "asc" }]
    });
  } catch {
    return [];
  }

  return offers.map((offer) => ({
    id: offer.id,
    name: offer.name,
    offerType: offer.offerType,
    priceAmount: Number(offer.priceAmount),
    priceCurrency: offer.priceCurrency,
    description: offer.description,
    billingInterval: offer.billingInterval
  }));
}

export async function getOfferById(offerId: string) {
  return db.offer.findUnique({
    where: { id: offerId },
    include: {
      entitlementRules: true
    }
  });
}
