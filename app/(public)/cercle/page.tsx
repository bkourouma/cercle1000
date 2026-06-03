import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpenCheck,
  Compass,
  Globe2,
  ShieldCheck,
  Sparkles,
  Target,
  Users
} from "lucide-react";

import { CTASection } from "@/components/marketing/cta-section";
import {
  BenefitCard,
  StepCard,
  TestimonialCard
} from "@/components/marketing/cards";
import { FAQAccordion } from "@/components/marketing/faq-accordion";
import { PageHero } from "@/components/marketing/page-hero";
import { SectionHeader } from "@/components/marketing/section-header";
import { ApplicationModal } from "@/components/forms/application-modal";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import {
  circleAudience,
  circleBenefits,
  circleFaqItems,
  circleIsItems,
  circleIsNotItems,
  circleJourney,
  circlePhilosophy,
  circleProfiles,
  selectionCriteria
} from "@/lib/content/public-site";

export const metadata: Metadata = {
  title: "Le Cercle",
  description:
    "Le Cercle des 1000 est une opportunité sélective par Envol IA : candidature, admission, accès privilégié et progression structurée autour de l'IA."
};

const benefitIcons = [BookOpenCheck, Compass, Users, Globe2] as const;
const philosophyIcons = [Sparkles, ShieldCheck, Target] as const;

export default function CerclePage() {
  return (
    <>
      <PageHero
        className="cercle-hero"
        actions={
          <>
            <ApplicationModal triggerLabel="Soumettre ma candidature" triggerVariant="primary" />
            <Button href="/#newsletter" size="lg" variant="outline">
              Recevoir la newsletter
            </Button>
          </>
        }
        badge="Opportunité sélective"
        description="Le Cercle des 1000 se présente comme un accès sélectif à une cohorte, des ressources mieux structurées et une progression plus ambitieuse. On n'y entre pas par l'achat, mais par la candidature."
        eyebrow="Le Cercle des 1000 par Envol IA"
        title={
          <>
            Un cercle sélectif pour une ambition <span className="hero-highlight">panafricaine</span>.
          </>
        }
        visual={
          <div className="hero-constellation">
            <div className="hero-signal-stack">
              <div className="hero-signal-card">
                <span className="hero-card__label">Admission</span>
                <h3>Curiosité, rigueur, engagement, impact.</h3>
                <p className="muted">
                  Les profils sont étudiés pour leur potentiel et leur sérieux, pas pour leur
                  pouvoir d'achat.
                </p>
              </div>
              <div className="hero-signal-card">
                <span className="hero-card__label">Accès privilégié</span>
                <p className="muted">
                  Cohorte, ressources mieux cadrées, replays et progression plus lisible.
                </p>
              </div>
            </div>
          </div>
        }
      />

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Le Cercle est pensé comme un cadre de progression sélectif, lisible et utile, directement relié à l'écosystème public Envol IA."
            eyebrow="Définition"
            title="Ce qu'est le Cercle et ce qu'il n'est pas"
          />
          <div className="comparison-grid">
            <Card className="comparison-card" variant="highlighted">
              <span className="eyebrow">Ce qu'il est</span>
              <h3>Une opportunité d'admission</h3>
              <ul className="comparison-card__list">
                {circleIsItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
            <Card className="comparison-card" variant="glass">
              <span className="eyebrow">Ce qu'il n'est pas</span>
              <h3>Pas une plateforme standard</h3>
              <ul className="comparison-card__list">
                {circleIsNotItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Le Cercle parle à des profils différents qui partagent une même envie de progression et d'utilité."
            eyebrow="Pour qui"
            title="Des profils multiples, une même dynamique"
          />
          <div className="audience-grid">
            {circleAudience.map((item, index) => (
              <StepCard
                key={item.title}
                description={item.description}
                step={`0${index + 1}`}
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Le bénéfice attendu n'est pas seulement l'accès à des contenus, mais une progression plus stable et plus utile."
            eyebrow="Bénéfices"
            title="Ce que Le Cercle des 1000 apporte"
          />
          <div className="cards-grid">
            {circleBenefits.map((item, index) => (
              <BenefitCard
                key={item.title}
                description={item.description}
                icon={benefitIcons[index]}
                kicker="Accès privilégié"
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="La sélection cherche des profils en mouvement, capables d'utiliser l'opportunité avec exigence et discernement."
            eyebrow="Sélection"
            title="Critères d'admission"
          />
          <div className="cards-grid">
            {selectionCriteria.map((item, index) => (
              <StepCard
                key={item}
                description="Nous cherchons moins un CV parfait qu'un potentiel lisible et une envie d'application réelle."
                step={`0${index + 1}`}
                title={item}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Le ton reste accessible, mais le niveau d'exigence est assumé. Le Cercle veut élever sans exclure inutilement."
            eyebrow="Philosophie"
            title="Inclusive, exigeante, tournée vers l'impact"
          />
          <div className="cards-grid">
            {circlePhilosophy.map((item, index) => (
              <BenefitCard
                key={item.title}
                description={item.description}
                icon={philosophyIcons[index]}
                kicker="Esprit du Cercle"
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Le parcours de candidature reste simple et lisible, sans logique commerciale parasite."
            eyebrow="Parcours"
            title="De la découverte à l'accès"
          />
          <div className="step-grid">
            {circleJourney.map((item, index) => (
              <StepCard
                key={item}
                description="Chaque étape clarifie la suivante : information, candidature, étude, réponse puis admission dans la cohorte."
                step={`0${index + 1}`}
                title={item}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Quelques voix qui montrent comment le Cercle peut transformer une curiosité diffuse en trajectoire plus claire."
            eyebrow="Profils"
            title="Témoignages et profils types"
          />
          <div className="voice-grid">
            {circleProfiles.map((item) => (
              <TestimonialCard
                key={item.name}
                location={item.location}
                name={item.name}
                quote={item.quote}
                role={item.role}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Les réponses utiles avant de soumettre une candidature."
            eyebrow="FAQ"
            title="Questions fréquentes"
          />
          <FAQAccordion items={circleFaqItems} />
        </div>
      </SectionWrapper>

      <CTASection
        actions={
          <>
            <ApplicationModal triggerLabel="Soumettre ma candidature" triggerVariant="accent" />
            <Button href="/videos" variant="outline">
              Commencer par les contenus publics <ArrowRight size={16} />
            </Button>
          </>
        }
        description="Si votre élan est réel, commencez par la newsletter et les contenus publics, puis candidatez au Cercle lorsque vous êtes prêt à entrer dans une cohorte plus exigeante."
        eyebrow="Prochaine étape"
        form={<NewsletterForm compact submitLabel="Recevoir les ouvertures" />}
        title="Entrer dans l'écosystème avant de viser l'admission"
      />
    </>
  );
}
