import type { Metadata } from "next";
import { ArrowRight, Search } from "lucide-react";

import { CTASection } from "@/components/marketing/cta-section";
import {
  ArticleCard,
  ResourceCard
} from "@/components/marketing/cards";
import { EmptyState } from "@/components/marketing/empty-state";
import { FilterBar } from "@/components/marketing/filter-bar";
import { PageHero } from "@/components/marketing/page-hero";
import { SectionHeader } from "@/components/marketing/section-header";
import { ApplicationModal } from "@/components/forms/application-modal";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { listPublishedPosts } from "@/lib/content/public-data";
import { blogGuideCards } from "@/lib/content/public-site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Le blog Envol IA transforme la newsletter en hub éditorial public : articles, recherches, décryptages et pont naturel vers Le Cercle des 1000."
};

type BlogPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const categories = ["Toutes", "Actualités IA", "Outils", "Décryptages", "Afrique & IA", "Newsletter"];

function normalizeCategory(value: string) {
  if (value === "Newsletter") {
    return "Newsletter";
  }

  return value;
}

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString("fr-FR") : "Bientôt";
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = (await searchParams) ?? {};
  const query = typeof params.q === "string" ? params.q.toLowerCase() : "";
  const category = typeof params.category === "string" ? params.category : "Toutes";
  const posts = await listPublishedPosts();

  const filteredPosts = posts.filter((post) => {
    const matchesQuery =
      !query ||
      post.title.toLowerCase().includes(query) ||
      post.excerpt.toLowerCase().includes(query) ||
      post.tags.some((tag) => tag.toLowerCase().includes(query));
    const matchesCategory =
      category === "Toutes" ||
      post.category === normalizeCategory(category) ||
      post.tags.includes(normalizeCategory(category));

    return matchesQuery && matchesCategory;
  });

  const featuredPost = filteredPosts[0] ?? posts[0];
  const gridPosts = filteredPosts.filter((post) => post.slug !== featuredPost?.slug);
  const recentPosts = posts.slice(0, 3);

  return (
    <>
      <PageHero
        className="blog-hero"
        actions={
          <Button href="#newsletter" size="lg" variant="accent">
            Recevoir la newsletter
          </Button>
        }
        badge="Hub éditorial public"
        description="Articles, décryptages et éditions newsletter pour clarifier l'IA, renforcer la découverte SEO et garder un lien direct avec les ouvertures de candidature."
        eyebrow="Blog et newsletter Envol IA"
        title={
          <>
            Une lecture calme, ambitieuse et <span className="hero-highlight">utile de l'IA</span>.
          </>
        }
        visual={
          <div className="hero-constellation">
            <div className="hero-editorial-stack">
              <div className="hero-editorial-card">
                <span className="hero-card__label">Recherche</span>
                <form action="/blog" className="newsletter-form newsletter-form--compact">
                  <div className="newsletter-form__grid">
                    <Input label="Recherche" name="q" placeholder="Afrique, outils, veille, agents..." />
                    <Input
                      defaultValue={category}
                      label="Catégorie"
                      name="category"
                      options={categories.map((item) => ({ label: item, value: item }))}
                      type="select"
                    />
                  </div>
                  <Button type="submit" variant="outline">
                    Rechercher <Search size={16} />
                  </Button>
                </form>
              </div>
              <div className="hero-editorial-card">
                <span className="hero-card__label">Newsletter</span>
                <p className="muted">
                  Le meilleur point d'entrée pour recevoir les nouvelles analyses et les prochaines
                  ouvertures du Cercle.
                </p>
              </div>
            </div>
          </div>
        }
      />

      {featuredPost ? (
        <SectionWrapper>
          <div className="section-stack">
            <SectionHeader
              description="L'article à lire en premier pour entrer dans le ton éditorial du moment."
              eyebrow="Article à la une"
        title="Sélection éditoriale"
            />
            <Card variant="highlighted">
              <div className="featured-story">
                <div className="section-stack" style={{ gap: "1rem" }}>
                  <div className="content-card__meta">
                    <span className="eyebrow">{featuredPost.category}</span>
                  </div>
                  <h2>{featuredPost.title}</h2>
                  <p className="lead">{featuredPost.excerpt}</p>
                  <div className="pill-list">
                    <span>{formatDate(featuredPost.publishedAt)}</span>
                    <span>{featuredPost.readTime}</span>
                    {(featuredPost.tags ?? []).slice(0, 2).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <Button href={`/blog/${featuredPost.slug}`} variant="primary">
                    Lire l'article <ArrowRight size={16} />
                  </Button>
                </div>
                <ArticleCard
                  category={featuredPost.category}
                  coverImageUrl={featuredPost.coverImageUrl}
                  excerpt={featuredPost.excerpt}
                  href={`/blog/${featuredPost.slug}`}
                  publishedLabel={formatDate(featuredPost.publishedAt)}
                  readTime={featuredPost.readTime}
                  tags={featuredPost.tags}
                  title={featuredPost.title}
                />
              </div>
            </Card>
          </div>
        </SectionWrapper>
      ) : null}

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Filtrer par catégorie ou par recherche pour naviguer dans le hub éditorial."
            eyebrow="Catégories"
            title="Explorer les articles"
          />
          <FilterBar
            meta={
              <>
                <span>{filteredPosts.length} articles visibles</span>
                <span>Catégorie : {category}</span>
              </>
            }
          >
            <form action="/blog" className="filter-bar__form">
              <Input defaultValue={query} label="Recherche" name="q" placeholder="veille, workflows, Afrique..." />
              <Input
                defaultValue={category}
                label="Catégorie"
                name="category"
                options={categories.map((item) => ({ label: item, value: item }))}
                type="select"
              />
              <Button type="submit" variant="accent">
                Filtrer
              </Button>
            </form>
          </FilterBar>

          {gridPosts.length ? (
            <div className="feature-grid">
              {gridPosts.map((post) => (
                <ArticleCard
                  key={post.slug}
                  category={post.category}
                  coverImageUrl={post.coverImageUrl}
                  excerpt={post.excerpt}
                  href={`/blog/${post.slug}`}
                  publishedLabel={formatDate(post.publishedAt)}
                  readTime={post.readTime}
                  tags={post.tags}
                  title={post.title}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              action={
                <Button href="/blog" variant="outline">
            Réinitialiser la recherche
                </Button>
              }
              description="Essayez un mot-clé plus large ou revenez à toutes les catégories."
              title="Aucun article ne correspond pour l'instant"
            />
          )}
        </div>
      </SectionWrapper>

      <SectionWrapper>
        <div className="section-stack">
          <SectionHeader
        description="Quelques portes d'entrée pour structurer votre lecture et rester au contact des bons enjeux."
            eyebrow="Guides"
            title="Contenus piliers"
          />
          <div className="cards-grid">
            {blogGuideCards.map((guide) => (
              <ResourceCard key={guide.title} description={guide.description} href="/blog" title={guide.title} />
            ))}
          </div>
        </div>
      </SectionWrapper>

      <CTASection
        actions={<Button href="/videos" variant="outline">Voir aussi les vidéos <ArrowRight size={16} /></Button>}
        description="La newsletter prolonge le blog avec les nouveaux articles, les éditions éditoriales et les alertes à forte valeur."
        eyebrow="Newsletter"
        form={<NewsletterForm compact submitLabel="Recevoir les prochaines analyses" />}
        id="newsletter"
        title="Transformer la lecture en rendez-vous régulier"
      />

      <SectionWrapper bg="darker">
        <div className="section-stack">
          <SectionHeader
            description="Les publications récentes et populaires pour prolonger votre visite sans friction."
            eyebrow="À lire aussi"
            title="Articles récents"
          />
          <div className="feature-grid">
            {recentPosts.map((post) => (
              <ArticleCard
                key={post.slug}
                category={post.category}
                coverImageUrl={post.coverImageUrl}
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

      <SectionWrapper>
        <Card variant="highlighted">
          <div className="comparison-grid">
            <div className="section-stack" style={{ gap: "1rem" }}>
              <span className="eyebrow">Le Cercle des 1000</span>
          <h2>Le blog est public. Le Cercle ajoute la cohorte, la sélection et l'accès privilégié.</h2>
              <p className="lead">
            Si vous voulez un cadre plus structuré que la simple lecture, la prochaine étape
                naturelle reste la candidature au Cercle.
              </p>
              <div className="button-row">
                <ApplicationModal triggerLabel="Soumettre ma candidature" triggerVariant="accent" />
                <Button href="/cercle" variant="outline">
              Comprendre l'opportunité <ArrowRight size={16} />
                </Button>
              </div>
            </div>
            <Card variant="glass">
              <h3>Le rôle du blog dans le funnel</h3>
              <ul className="comparison-card__list">
            <li>Faire découvrir la qualité éditoriale d'Envol IA</li>
                <li>Capturer l'email via la newsletter</li>
            <li>Montrer qu'une progression plus sélective existe ensuite</li>
              </ul>
            </Card>
          </div>
        </Card>
      </SectionWrapper>
    </>
  );
}
