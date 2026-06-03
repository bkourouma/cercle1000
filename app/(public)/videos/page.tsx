import type { Metadata } from "next";
import { ArrowRight, Compass, Search, Sparkles } from "lucide-react";

import { CTASection } from "@/components/marketing/cta-section";
import { EmptyState } from "@/components/marketing/empty-state";
import { FAQAccordion } from "@/components/marketing/faq-accordion";
import { FilterBar } from "@/components/marketing/filter-bar";
import { PageHero } from "@/components/marketing/page-hero";
import { SectionHeader } from "@/components/marketing/section-header";
import { StepCard, VideoCard } from "@/components/marketing/cards";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import {
  circleExperience,
  publicExperience,
  videoFaqItems,
  videoLearningPath
} from "@/lib/content/public-site";
import { listPublicVideos } from "@/lib/youtube";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Vidéos",
  description:
    "Catalogue public des vidéos Envol IA : recherche, filtres, parcours de découverte et pont naturel vers Le Cercle des 1000."
};

type VideosPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const categories = ["Toutes", "Actualités IA", "Comment ça marche", "Formations", "Interviews"];
const levels = ["Tous", "Commencer", "Utiliser", "Approfondir"];
const durations = ["Toutes", "Courtes", "Moyennes", "Longues"];
const sorts = ["recent", "ancien", "court", "long"];

function getVideoLevel(video: Awaited<ReturnType<typeof listPublicVideos>>[number]) {
  if (video.isFormation) {
    return "Approfondir";
  }

  if (video.category === "Comment ça marche") {
    return "Utiliser";
  }

  return "Commencer";
}

function getDurationMinutes(duration: string) {
  const match = duration.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

function matchesDuration(duration: string, filter: string) {
  const minutes = getDurationMinutes(duration);

  if (filter === "Courtes") {
    return minutes <= 12;
  }

  if (filter === "Moyennes") {
    return minutes > 12 && minutes <= 22;
  }

  if (filter === "Longues") {
    return minutes > 22;
  }

  return true;
}

export default async function VideosPage({ searchParams }: VideosPageProps) {
  const params = (await searchParams) ?? {};
  const query = typeof params.q === "string" ? params.q.toLowerCase() : "";
  const category = typeof params.category === "string" ? params.category : "Toutes";
  const level = typeof params.level === "string" ? params.level : "Tous";
  const duration = typeof params.duration === "string" ? params.duration : "Toutes";
  const sort = typeof params.sort === "string" ? params.sort : "recent";
  const allVideos = await listPublicVideos();

  const filteredVideos = allVideos
    .map((video) => ({ ...video, level: getVideoLevel(video), minutes: getDurationMinutes(video.duration) }))
    .filter((video) => {
      const matchesCategory = category === "Toutes" || video.category === category;
      const matchesLevel = level === "Tous" || video.level === level;
      const matchesQuery = !query || video.title.toLowerCase().includes(query);
      return matchesCategory && matchesLevel && matchesDuration(video.duration, duration) && matchesQuery;
    })
    .sort((left, right) => {
      if (sort === "ancien") {
        return left.date.localeCompare(right.date);
      }

      if (sort === "court") {
        return left.minutes - right.minutes;
      }

      if (sort === "long") {
        return right.minutes - left.minutes;
      }

      return right.date.localeCompare(left.date);
    });

  const featuredVideo = filteredVideos[0];
  const gridVideos = featuredVideo ? filteredVideos.slice(1) : filteredVideos;

  return (
    <>
      <PageHero
        className="videos-hero"
        actions={
          <Button href="/cercle" size="lg" variant="ghost">
            Le Cercle va plus loin <ArrowRight size={16} />
          </Button>
        }
        badge="Catalogue public Envol IA"
        description="Explorez les vidéos publiques, filtrez par intention ou niveau, puis utilisez le Cercle comme prochaine étape si vous cherchez un cadre plus structuré."
        eyebrow="Recherche, filtres et découverte"
        title={
          <>
            Des vidéos claires pour <span className="hero-highlight">comprendre puis agir</span>.
          </>
        }
        visual={
          <div className="hero-constellation">
            <div className="hero-editorial-stack">
              <div className="hero-editorial-card">
                <span className="hero-card__label">Parcours</span>
                <h3>Commencer, utiliser, approfondir.</h3>
                <p className="muted">
        Le catalogue public donne le contexte. Le Cercle ajoute la progression et l'accès
        privilégié.
                </p>
              </div>
              <div className="hero-editorial-card">
                <span className="hero-card__label">Filtre rapide</span>
                <form action="/videos" className="newsletter-form newsletter-form--compact">
                  <div className="newsletter-form__grid">
                    <Input label="Recherche" name="q" placeholder="Agents IA, prompts, productivité..." />
                    <Input
                      defaultValue={category}
                      label="Catégorie"
                      name="category"
                      options={categories.map((item) => ({ label: item, value: item }))}
                      type="select"
                    />
                  </div>
                  <Button type="submit" variant="accent">
                    Filtrer <Search size={16} />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        }
      />

      {featuredVideo ? (
        <SectionWrapper>
          <div className="section-stack">
            <SectionHeader
          description="Une vidéo mise en avant pour orienter rapidement votre prochaine session de visionnage."
              eyebrow="En vedette"
              title="Le point d'entrée du moment"
            />
            <Card variant="highlighted">
              <div className="featured-story">
                <VideoCard
                  category={featuredVideo.category}
                  duration={featuredVideo.duration}
                  hint={featuredVideo.membersOnlyHint}
                  level={featuredVideo.level}
                  publishedLabel={new Date(featuredVideo.date).toLocaleDateString("fr-FR")}
                  sourceType={featuredVideo.sourceType}
                  sourceUrl={featuredVideo.sourceUrl}
                  thumbnailUrl={featuredVideo.thumbnailUrl}
                  title={featuredVideo.title}
                  videoId={featuredVideo.videoId}
                />
                <div className="section-stack" style={{ gap: "1rem" }}>
                  <span className="eyebrow">Pourquoi celle-ci</span>
                  <h3>Un contenu utile pour entrer dans le bon niveau de lecture.</h3>
                  <p className="muted">
              Utilisez cette vidéo comme point de départ, puis poursuivez avec les autres
                    contenus du catalogue selon votre niveau d'avancement.
                  </p>
                  <div className="pill-list">
                    <span>{featuredVideo.category}</span>
                    <span>{featuredVideo.level}</span>
                    <span>{featuredVideo.duration}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </SectionWrapper>
      ) : null}

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
          description="Un moteur de recherche simple, quelques filtres utiles et un tri clair pour garder une expérience agréable."
            eyebrow="Filtres"
            title="Explorer le catalogue"
          />
          <FilterBar
            meta={
              <>
              <span>{filteredVideos.length} vidéos visibles</span>
                <span>Tri : {sort}</span>
              </>
            }
          >
            <form action="/videos" className="filter-bar__form">
              <Input defaultValue={query} label="Recherche" name="q" placeholder="Workflow, outils, Afrique..." />
              <Input
                defaultValue={category}
                label="Catégorie"
                name="category"
                options={categories.map((item) => ({ label: item, value: item }))}
                type="select"
              />
              <Input
                defaultValue={level}
                label="Niveau"
                name="level"
                options={levels.map((item) => ({ label: item, value: item }))}
                type="select"
              />
              <Input
                defaultValue={duration}
                label="Durée"
                name="duration"
                options={durations.map((item) => ({ label: item, value: item }))}
                type="select"
              />
              <Input
                defaultValue={sort}
                label="Tri"
                name="sort"
                options={[
                  { label: "Plus récentes", value: "recent" },
                  { label: "Plus anciennes", value: "ancien" },
                  { label: "Les plus courtes", value: "court" },
                  { label: "Les plus longues", value: "long" }
                ]}
                type="select"
              />
              <Button type="submit" variant="accent">
                Appliquer
              </Button>
            </form>
          </FilterBar>

          {gridVideos.length ? (
            <div className="feature-grid">
              {gridVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  category={video.category}
                  duration={video.duration}
                  hint={video.membersOnlyHint}
                  level={video.level}
                  publishedLabel={new Date(video.date).toLocaleDateString("fr-FR")}
                  sourceType={video.sourceType}
                  sourceUrl={video.sourceUrl}
                  thumbnailUrl={video.thumbnailUrl}
                  title={video.title}
                  videoId={video.videoId}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              action={
                <Button href="/videos" variant="outline">
              Réinitialiser les filtres
                </Button>
              }
            description="Essayez une recherche plus large ou revenez au tri par défaut pour voir le catalogue complet."
            title="Aucune vidéo ne correspond pour l'instant"
            />
          )}
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
          description="Une manière simple d'utiliser les vidéos publiques comme rampe d'accès avant d'aller vers des formats plus structurés."
          eyebrow="Parcours de découverte"
            title="Comment progresser avec les contenus publics"
          />
          <div className="step-grid">
            {videoLearningPath.map((item, index) => (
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
          description="Le catalogue public donne une base solide. Le Cercle ajoute une structure, une cohorte et un accès plus privilégié."
            eyebrow="Le Cercle va plus loin"
          title="Contenus publics vs expérience Cercle"
          />
          <div className="comparison-grid">
            <Card className="comparison-card" variant="glass">
              <span className="eyebrow">Public</span>
              <h3>Comprendre et tester</h3>
              <ul className="comparison-card__list">
                {publicExperience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
            <Card className="comparison-card" variant="highlighted">
              <span className="eyebrow">Cercle</span>
              <h3>Structurer et accélérer</h3>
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
          description="Les réponses courtes pour bien utiliser le catalogue public."
            eyebrow="FAQ"
            title="Questions rapides"
          />
          <FAQAccordion items={videoFaqItems} />
        </div>
      </SectionWrapper>

      <CTASection
        actions={
          <Button href="/cercle" variant="outline">
            Découvrir Le Cercle des 1000 <Compass size={16} />
          </Button>
        }
        description="Recevez les prochaines vidéos, les nouveaux articles et les ouvertures de candidature avant tout le monde."
        eyebrow="Newsletter"
        form={<NewsletterForm compact submitLabel="Recevoir les annonces" />}
        note="Le catalogue public est ouvert. Le Cercle sert ensuite de prochaine étape sélective."
        title="Rester au contact des bons contenus, puis viser l'accès privilégié"
      />
    </>
  );
}
