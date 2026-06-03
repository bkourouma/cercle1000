import type { Metadata } from "next";
import { ArrowRight, Compass, PlayCircle, Sparkles, Users } from "lucide-react";

import { CTASection } from "@/components/marketing/cta-section";
import { BenefitCard, MasterclassCard } from "@/components/marketing/cards";
import { FAQAccordion } from "@/components/marketing/faq-accordion";
import { PageHero } from "@/components/marketing/page-hero";
import { SectionHeader } from "@/components/marketing/section-header";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { listPublicMasterclasses } from "@/lib/content/public-data";
import {
  masterclassFaqItems,
  masterclassSpeakers,
  masterclassWhyAttend
} from "@/lib/content/public-site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masterclasses",
  description:
    "Masterclasses Envol IA : sessions premium ponctuelles pour approfondir l'IA avec une communication sobre et une expérience haut de gamme."
};

const whyIcons = [Sparkles, Compass, Users] as const;

export default async function MasterclassesPage() {
  const masterclasses = await listPublicMasterclasses();
  const upcoming = masterclasses.filter((item) => item.status === "upcoming");
  const replays = masterclasses.filter((item) => item.status === "replay_available");
  const featured = upcoming[0] ?? masterclasses[0];

  return (
    <>
      <PageHero
        className="masterclasses-hero"
        actions={
          <>
            <Button href="#sessions" size="lg" variant="accent">
              Voir les prochaines sessions
            </Button>
            <Button href="#annonces" size="lg" variant="outline">
              Recevoir les annonces
            </Button>
          </>
        }
        badge="Sessions premium ponctuelles"
        description="Les masterclasses prolongent l'univers Envol IA avec des formats plus denses et plus cadrés. Quand une session est payante, l'information est donnée avec tact, comme un détail d'inscription."
        eyebrow="Approfondir avec sobriété"
        title={
          <>
            Des masterclasses <span className="hero-highlight">premium et ponctuelles</span> pour aller plus loin.
          </>
        }
        visual={
          <div className="hero-constellation">
            <div className="hero-signal-stack">
              <div className="hero-signal-card">
                <span className="hero-card__label">Session à la une</span>
                <h3>{featured.title}</h3>
                <p className="muted">{featured.description}</p>
              </div>
              <div className="hero-signal-card">
                <span className="hero-card__label">Format</span>
                <p className="muted">
              Live sélectifs, replays disponibles et continuités possibles avec Le Cercle des
                  1000.
                </p>
              </div>
            </div>
          </div>
        }
      />

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
        description="La session mise en avant du moment, avec le niveau d'information nécessaire pour décider calmement."
            eyebrow="À la une"
            title="Session mise en avant"
          />
          <Card variant="highlighted">
            <div className="featured-story">
              <div className="section-stack" style={{ gap: "1rem" }}>
                <span className="eyebrow">{featured.theme}</span>
                <h2>{featured.title}</h2>
                <p className="lead">{featured.description}</p>
                <div className="pill-list">
                  <span>{featured.formatLabel}</span>
                  <span>{featured.durationLabel}</span>
                  <span>{featured.seatsLabel}</span>
                </div>
              </div>
              <MasterclassCard
                ctaHref={featured.registrationUrl ?? featured.replayUrl ?? "/masterclasses"}
        ctaLabel={featured.status === "upcoming" ? "Voir la session" : "Accéder au replay"}
                description={featured.description}
                durationLabel={featured.durationLabel}
                formatLabel={featured.formatLabel}
                instructorName={featured.instructorName}
                priceLabel={`${featured.price.toLocaleString("fr-FR")} ${featured.currency}`}
                scheduledLabel={featured.scheduledAt.toLocaleDateString("fr-FR")}
                statusLabel={featured.status === "upcoming" ? "À venir" : "Replay"}
                statusVariant={featured.status === "upcoming" ? "warning" : "premium"}
                title={featured.title}
              />
            </div>
          </Card>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Les masterclasses servent à densifier la pratique sans casser l'identité premium et crédible du site."
            eyebrow="Pourquoi participer"
            title="Ce que ces sessions apportent"
          />
          <div className="cards-grid">
            {masterclassWhyAttend.map((item, index) => (
              <BenefitCard
                key={item.title}
                description={item.description}
                icon={whyIcons[index]}
                kicker="Masterclass"
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper id="sessions">
        <div className="section-stack">
          <SectionHeader
        description="Les prochaines sessions ouvertes à l'inscription."
            eyebrow="À venir"
            title="Sessions à venir"
          />
          <div className="feature-grid">
            {upcoming.map((item) => (
              <MasterclassCard
                key={item.slug}
                ctaHref={item.registrationUrl ?? "/masterclasses"}
                ctaLabel="Voir la session"
                description={item.description}
                durationLabel={item.durationLabel}
                formatLabel={item.formatLabel}
                instructorName={item.instructorName}
                priceLabel={`${item.price.toLocaleString("fr-FR")} ${item.currency}`}
                scheduledLabel={item.scheduledAt.toLocaleDateString("fr-FR")}
                statusLabel="À venir"
                statusVariant="warning"
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Des replays disponibles quand l'approfondissement peut se faire en différé."
            eyebrow="Replays"
            title="Replays disponibles"
          />
          <div className="feature-grid">
            {replays.map((item) => (
              <MasterclassCard
                key={item.slug}
                ctaHref={item.replayUrl ?? "/masterclasses"}
                  ctaLabel="Accéder au replay"
                description={item.description}
                durationLabel={item.durationLabel}
                formatLabel={item.formatLabel}
                instructorName={item.instructorName}
                priceLabel={`${item.price.toLocaleString("fr-FR")} ${item.currency}`}
                scheduledLabel={item.scheduledAt.toLocaleDateString("fr-FR")}
                statusLabel="Replay"
                statusVariant="premium"
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Des voix qui cadrent, clarifient et rendent l'IA actionnable."
            eyebrow="Intervenants"
            title="Qui anime ces sessions"
          />
          <div className="cards-grid">
            {masterclassSpeakers.map((speaker) => (
              <BenefitCard
                key={speaker.name + speaker.role}
                description={speaker.focus}
                icon={Users}
                kicker={speaker.role}
                title={speaker.name}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
        description="Le Cercle reste l'opportunité sélective. Les masterclasses servent de formats premium ponctuels qui prolongent l'expérience."
            eyebrow="Lien avec le Cercle"
            title="Une continuité, pas une confusion"
          />
          <Card className="comparison-card" variant="highlighted">
          <h3>Le Cercle structure la progression. Les masterclasses approfondissent un sujet.</h3>
            <ul className="comparison-card__list">
            <li>Le Cercle ouvre un accès privilégié à une cohorte et à une progression plus nette.</li>
              <li>Les masterclasses proposent un approfondissement ponctuel, premium et sobre.</li>
            <li>Les deux appartiennent au même écosystème Envol IA sans mélanger leurs promesses.</li>
            </ul>
          </Card>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
        description="Les précisions utiles avant de réserver une session."
            eyebrow="FAQ"
            title="Questions fréquentes"
          />
          <FAQAccordion items={masterclassFaqItems} />
        </div>
      </SectionWrapper>

      <CTASection
        actions={
          <Button href="/cercle" variant="outline">
            Voir le lien avec Le Cercle des 1000 <ArrowRight size={16} />
          </Button>
        }
        description="Recevez les prochaines annonces de sessions, les disponibilités de replay et les nouveaux approfondissements sans surveiller le site en permanence."
        eyebrow="Annonces"
        form={<NewsletterForm compact submitLabel="Recevoir les prochaines sessions" />}
        id="annonces"
        note="Certaines sessions peuvent être payantes, mais la relation reste sobre et premium."
        title="Rester informé des prochaines masterclasses"
      />
    </>
  );
}
