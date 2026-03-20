import { OfferGrid } from "@/components/commerce/offer-cards/offer-grid";
import { OffersBrowser } from "@/components/shared/offers-browser";
import { PageHeader } from "@/components/shared/page-header";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { listOffers } from "@/lib/billing/offer-service";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const items = await listOffers();
  async function noopCheckout() {
    "use server";
  }

  return (
    <>
      <PageHeader
        badge="Offres"
        breadcrumb="Accueil / Offres"
        subtitle="Grille filtrable, hiérarchie premium claire et CTA visibles sur chaque proposition."
        title="Toutes les offres du Cercle, regroupées par niveau et intention."
      />
      <SectionWrapper>
        <OffersBrowser items={items} />
      </SectionWrapper>
      <SectionWrapper bg="darker">
        <OfferGrid checkoutAction={noopCheckout} items={items} />
      </SectionWrapper>
    </>
  );
}
