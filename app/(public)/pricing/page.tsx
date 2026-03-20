import { PageHeader } from "@/components/shared/page-header";
import { PricingShowcase } from "@/components/shared/pricing-showcase";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export default function PricingPage() {
  return (
    <>
      <PageHeader
        badge="Tarifs"
        breadcrumb="Accueil / Tarifs"
        subtitle="Des plans lisibles, un toggle mensuel/annuel, des avantages comparables et Mobile Money mis en avant."
        title="Choisissez une formule adaptée à votre niveau d'ambition."
      />
      <SectionWrapper>
        <PricingShowcase />
      </SectionWrapper>
    </>
  );
}
