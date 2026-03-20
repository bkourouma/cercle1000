import { CtaSection } from "@/components/landing/cta-section";
import { HeroSection } from "@/components/landing/hero-section";
import { JourneySection } from "@/components/landing/journey-section";
import { PricingPreview } from "@/components/landing/pricing-preview";
import { StatsSection } from "@/components/landing/stats-section";
import { ValuesSection } from "@/components/landing/values-section";
import { Testimonials } from "@/components/shared/testimonials";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <ValuesSection />
      <JourneySection />
      <PricingPreview />
      <SectionWrapper>
        <div className="section-stack">
          <div>
            <span className="eyebrow">Preuve sociale</span>
            <h2>Une expérience qui renforce la crédibilité de la marque à chaque interaction.</h2>
          </div>
          <Testimonials />
        </div>
      </SectionWrapper>
      <CtaSection />
    </>
  );
}
