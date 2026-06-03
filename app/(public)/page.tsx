import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpenCheck,
  Compass,
  FileText,
  Globe2,
  GraduationCap,
  Radio,
  Sparkles,
  Users
} from "lucide-react";

import { CTASection } from "@/components/marketing/cta-section";
import {
  ArticleCard,
  BenefitCard,
  MasterclassCard,
  StepCard,
  VideoCard
} from "@/components/marketing/cards";
import { FAQAccordion } from "@/components/marketing/faq-accordion";
import { PageHero } from "@/components/marketing/page-hero";
import { SectionHeader } from "@/components/marketing/section-header";
import { StatsStrip } from "@/components/marketing/stats-strip";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { listPublishedPosts } from "@/lib/content/public-data";
import { listPublicMasterclasses } from "@/lib/content/public-data";
import {
  circleExperience,
  discoveryJourney,
  ecosystemItems,
  homeFaqItems,
  homeHeroStats,
  manifestoItems,
  proofBarItems,
  publicExperience
} from "@/lib/content/public-site";
import { listLatestYoutubeVideos } from "@/lib/youtube";

export const revalidate = 3600;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Accueil",
  description:
    "Newsletter, contenus publics et candidature sélective : Le Cercle des 1000 par Envol IA aide 1 000 Africains à apprendre, s'orienter et progresser grâce à l'IA."
};

const manifestoIcons = [Sparkles, Globe2, GraduationCap] as const;
const ecosystemIcons = [Radio, FileText, Compass, Users] as const;

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString("fr-FR") : "Bientôt";
}

export default async function HomePage() {
  const [videos, posts, masterclasses] = await Promise.all([
    listLatestYoutubeVideos(3),
    listPublishedPosts(3),
    listPublicMasterclasses(4)
  ]);

  const featuredMasterclasses = masterclasses
    .filter((item) => item.status === "upcoming")
    .slice(0, 2);

  return (
    <>
      <PageHero
        className="home-hero"
        actions={
          <>
            <Button href="/inscription" size="lg" variant="accent">
              S'inscrire au Cercle 1000 <ArrowRight size={16} />
            </Button>
            <Button href="#newsletter" size="lg" variant="outline">
              Recevoir la newsletter
            </Button>
            <Button href="/cercle" size="lg" variant="ghost">
              Découvrir le Cercle
            </Button>
          </>
        }
        badge="Écosystème premium Envol IA"
        description="Le Cercle des 1000 aide 1 000 Africains à comprendre, appliquer et élever leur trajectoire grâce à l'IA. Commencez librement avec la newsletter, les vidéos et le blog, puis candidatez à une opportunité sélective."
        eyebrow="Former, orienter et élever 1 000 Africains grâce à l'IA"
        stats={<StatsStrip className="home-hero__stats" items={homeHeroStats} />}
        title={
          <>
            L'avenir de l'IA en Afrique se construit <span className="hero-highlight">dès maintenant</span>.
          </>
        }
        visual={
          <div className="hero-constellation home-hero__constellation">
            <div className="home-hero__visual-grid">
              <div className="hero-editorial-card home-hero__card home-hero__card--positioning">
                <span className="hero-card__label">Positionnement</span>
                <h3>Une newsletter gratuite, accessible instantanément.</h3>
                <p className="muted">
                  Inscrivez-vous gratuitement et recevez chaque semaine les actualités, tendances
                  et opportunités utiles pour mieux comprendre l'IA.
                </p>
              </div>
              <div className="hero-editorial-card hero-editorial-card--newsletter home-hero__card home-hero__card--newsletter">
                <span className="hero-card__label">Accès prioritaire</span>
                <NewsletterForm
                  className="newsletter-form--hero"
                  compact
                  consentLabel="J'accepte de recevoir les éditions et alertes de candidature Envol IA."
                  hideHelperText
                  hideNote
                  submitLabel="Recevoir les éditions"
                />
              </div>
            </div>
          </div>
        }
      />

      <SectionWrapper>
        <div className="proof-grid">
          {proofBarItems.map((item) => (
            <div key={item.label} className="proof-bar">
              <div className="proof-bar__item">
                <span className="proof-bar__label">{item.label}</span>
                <p className="proof-bar__text">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Le Cercle des 1000 naît d'une ambition simple : rendre l'IA lisible, utile et plus accessible sans diluer l'exigence ni copier les codes d'un SaaS standard."
            eyebrow="Manifesto"
            title="Pourquoi ce Cercle existe"
          />
          <div className="cards-grid">
            {manifestoItems.map((item, index) => (
              <BenefitCard
                key={item.title}
                description={item.description}
                icon={manifestoIcons[index]}
                kicker="Vision"
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Un point d'entrée gratuit, éditorial et progressif pour entrer dans l'univers Envol IA sans confusion."
            eyebrow="Écosystème"
            title="Ce que vous trouverez ici"
          />
          <div className="cards-grid">
            {ecosystemItems.map((item, index) => (
              <BenefitCard
                key={item.title}
                description={item.description}
                icon={ecosystemIcons[index]}
                kicker={item.kicker}
                title={item.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            description="Le site guide d'abord vers la newsletter, puis vers la découverte des contenus et la candidature."
            eyebrow="Parcours"
            title="Un funnel clair et non agressif"
          />
          <div className="step-grid">
            {discoveryJourney.map((item, index) => (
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

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Les contenus publics servent de rampe d'accès. Le Cercle ajoute un cadre plus structuré, plus sélectif et plus privilégié."
            eyebrow="En pratique"
            title="La différence entre l'expérience publique et Le Cercle des 1000"
          />
          <div className="comparison-grid">
            <Card className="comparison-card" variant="glass">
              <span className="eyebrow">Accès public</span>
              <h3>Commencer librement</h3>
              <ul className="comparison-card__list">
                {publicExperience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
            <Card className="comparison-card" variant="highlighted">
              <span className="eyebrow">Accès privilégié</span>
              <h3>Rejoindre une cohorte sélective</h3>
              <ul className="comparison-card__list">
                {circleExperience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            action={
              <Button href="/videos" variant="outline">
                Voir toutes les vidéos <ArrowRight size={16} />
              </Button>
            }
            description="Quelques contenus publics pour commencer à comprendre les usages, les outils et les bons réflexes."
            eyebrow="À la une"
            title="Vidéos mises en avant"
          />
          <div className="feature-grid">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                category={video.category}
                duration={video.duration}
                hint={video.membersOnlyHint}
                level={video.isFormation ? "Approfondir" : "Commencer"}
                publishedLabel={new Date(video.date).toLocaleDateString("fr-FR")}
                sourceType={video.sourceType}
                sourceUrl={video.sourceUrl}
                thumbnailUrl={video.thumbnailUrl}
                title={video.title}
                videoId={video.videoId}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            action={
              <Button href="/masterclasses" variant="outline">
                Explorer les masterclasses <ArrowRight size={16} />
              </Button>
            }
            description="Des rendez-vous ponctuels, premium et sobres pour approfondir des sujets précis avec plus de densité."
            eyebrow="Montée en gamme"
            title="Masterclasses en avant"
          />
          <div className="feature-grid">
            {featuredMasterclasses.map((item) => (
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

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
            action={
              <Button href="/blog" variant="outline">
                Ouvrir le blog <ArrowRight size={16} />
              </Button>
            }
            description="Un hub éditorial pour comprendre les signaux utiles, recevoir les analyses et rester au plus près des prochaines ouvertures."
            eyebrow="Éditorial"
            title="Blog et newsletter"
          />
          <div className="feature-grid">
            {posts.map((post) => (
              <ArticleCard
                key={post.slug}
                category={post.category}
                excerpt={post.excerpt}
                href={`/blog/${post.slug}`}
                publishedLabel={formatDate(post.publishedAt)}
                readTime={post.readTime}
                tags={post.tags}
                title={post.title}
              />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Les questions qui reviennent le plus souvent autour du point d'entrée, de la candidature et des masterclasses."
            eyebrow="FAQ"
            title="Avant de continuer"
          />
          <FAQAccordion items={homeFaqItems} />
        </div>
      </SectionWrapper>

      <CTASection
        actions={
          <>
            <Button href="/inscription" size="lg" variant="accent">
              S'inscrire au Cercle 1000 <ArrowRight size={16} />
            </Button>
            <Button href="/cercle" variant="outline">
              Comprendre l'opportunité <ArrowRight size={16} />
            </Button>
          </>
        }
        description="Entrez par la newsletter pour recevoir les prochaines analyses, les nouveaux contenus et les ouvertures de candidature, puis décidez si le Cercle correspond à votre trajectoire."
        eyebrow="Dernière étape"
        form={<NewsletterForm compact submitLabel="Recevoir la newsletter premium" />}
        id="newsletter"
        note="Le Cercle des 1000 reste une opportunité sélective. Les masterclasses, elles, servent à approfondir ponctuellement."
        title="Commencer gratuitement, puis candidater à une opportunité plus sélective"
      />
    </>
  );
}
