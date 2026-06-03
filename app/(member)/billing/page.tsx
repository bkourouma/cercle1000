import { redirect } from "next/navigation";

import { AccessGate } from "@/components/commerce/access-gate";
import { OfferGrid } from "@/components/commerce/offer-cards/offer-grid";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getReferralForUser } from "@/lib/referrals/attribution-service";
import { createCheckoutSession } from "@/lib/billing/checkout-service";
import { listActiveEntitlements } from "@/lib/billing/entitlement-service";
import { listOffers } from "@/lib/billing/offer-service";

type BillingPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const session = await requireSession("member_free");
  const [items, entitlements, inboundReferral] = await Promise.all([
    listOffers(),
    listActiveEntitlements(session.user!.id),
    getReferralForUser(session.user!.id)
  ]);
  const params = (await searchParams) ?? {};
  const checkoutMessage =
    typeof params.checkout === "string"
      ? "Session de paiement créée. Confirmez-la depuis l'historique sandbox."
      : undefined;

  async function checkoutAction(formData: FormData) {
    "use server";

    const actor = await requireSession("member_free");
    const checkout = await createCheckoutSession(actor.user!.id, {
      offerId: String(formData.get("offerId") ?? ""),
      paymentMethodType: String(formData.get("paymentMethodType") ?? "mobile_money")
    });

    redirect(`/billing/history?providerReference=${encodeURIComponent(checkout.providerReference)}&checkout=1`);
  }

  return (
    <>
      <Card variant="highlighted">
        <Badge variant="premium">Offres membre</Badge>
        <h1>Débloquez les avantages premium</h1>
        <p className="muted">
          Choisissez une offre, créez une transaction persistante, puis confirmez-la dans le flux sandbox.
        </p>
        {inboundReferral ? (
          <p className="muted">
            Votre compte a été parrainé. Le premier achat confirmé qualifie votre parrainage et vos
            avantages associés.
          </p>
        ) : null}
        {checkoutMessage ? <p>{checkoutMessage}</p> : null}
      </Card>
      <AccessGate entitlements={entitlements} />
      <OfferGrid checkoutAction={checkoutAction} items={items} />
    </>
  );
}
