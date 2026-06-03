import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";

import { CTASection } from "@/components/marketing/cta-section";
import { ArticleCard } from "@/components/marketing/cards";
import { PageHero } from "@/components/marketing/page-hero";
import { SectionHeader } from "@/components/marketing/section-header";
import { ApplicationModal } from "@/components/forms/application-modal";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { getPublishedPostBySlug, listPublishedPosts } from "@/lib/content/public-data";

export const dynamic = "force-dynamic";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString("fr-FR") : "Bientôt";
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return { title: "Article introuvable" };
  }

  return {
    description: post.excerpt,
    openGraph: {
      description: post.excerpt,
      title: post.title,
      type: "article"
    },
    title: post.title
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [post, recentPosts] = await Promise.all([
    getPublishedPostBySlug(slug),
    listPublishedPosts(3)
  ]);

  if (!post) {
    notFound();
  }

  const paragraphs = (post.body ?? post.excerpt)
    .split(/\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const relatedPosts = recentPosts.filter((item) => item.slug !== post.slug).slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    datePublished: post.publishedAt?.toISOString(),
    description: post.excerpt,
    headline: post.title,
    inLanguage: "fr-FR",
    publisher: {
      "@type": "Organization",
      name: "Envol IA"
    }
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />
      <PageHero
        className="article-hero"
        badge="Article"
        description={post.excerpt}
        eyebrow={`Publication du ${formatDate(post.publishedAt)}`}
        title={post.title}
        visual={
          post.coverImageUrl ? (
            <div className="article-hero-cover">
              <img alt="" src={post.coverImageUrl} />
            </div>
          ) : (
            <div className="hero-constellation">
            <div className="hero-editorial-stack">
              <div className="hero-editorial-card">
                <span className="hero-card__label">Catégorie</span>
                <h3>{post.category}</h3>
                <p className="muted">Lecture estimée : {post.readTime}</p>
              </div>
              <div className="hero-editorial-card">
                <span className="hero-card__label">Tags</span>
                <div className="pill-list">
                  {post.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
            </div>
          )
        }
      />

      <SectionWrapper>
        <div className="blog-layout">
          <article className="article-body">
            {paragraphs.map((paragraph, index) => (
              <p key={`paragraph-${index}`}>{paragraph}</p>
            ))}
          </article>
          <aside className="section-stack">
            <Card className="toc-card" variant="glass">
              <span className="eyebrow">Continuer</span>
              <h3>Recevoir les prochains articles</h3>
      <NewsletterForm compact submitLabel="Recevoir les prochaines éditions" />
            </Card>
            <Card variant="glass">
              <h3>Le Cercle des 1000</h3>
              <p className="muted">
        Les articles sont publics. Le Cercle ajoute une cohorte, une sélection et un accès
        privilégié à une progression plus structurée.
              </p>
              <ApplicationModal triggerLabel="Soumettre ma candidature" triggerVariant="accent" />
            </Card>
          </aside>
        </div>
      </SectionWrapper>

      {relatedPosts.length ? (
        <SectionWrapper bg="darker">
          <div className="section-stack">
            <SectionHeader
        description="Deux articles pour prolonger votre lecture dans le même univers éditorial."
              eyebrow="À lire ensuite"
              title="Continuer l'exploration"
            />
            <div className="feature-grid">
              {relatedPosts.map((item) => (
                <ArticleCard
                  key={item.slug}
                  category={item.category}
                  coverImageUrl={item.coverImageUrl}
                  excerpt={item.excerpt}
                  href={`/blog/${item.slug}`}
                  publishedLabel={formatDate(item.publishedAt)}
                  readTime={item.readTime}
                  tags={item.tags}
                  title={item.title}
                />
              ))}
            </div>
          </div>
        </SectionWrapper>
      ) : null}

      <CTASection
        actions={
          <Button href="/blog" variant="outline">
            Revenir au blog <ArrowRight size={16} />
          </Button>
        }
        description="Gardez le lien avec les prochaines analyses, les nouvelles éditions et les ouvertures de candidature sans surveiller le site quotidiennement."
        eyebrow="Newsletter"
        form={<NewsletterForm compact submitLabel="Recevoir les prochains articles" />}
        title="Transformer cette lecture en rendez-vous éditorial"
      />
    </>
  );
}
