import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, CalendarDays, Clock3, MapPin, PlayCircle, UserRound } from "lucide-react";

import { YoutubeFacade } from "@/components/media/youtube-facade";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ManagedVideoSourceType } from "@/lib/videos/source";

type VideoCardProps = {
  category: string;
  duration: string;
  hint?: string;
  level?: string;
  publishedLabel: string;
  sourceType?: ManagedVideoSourceType;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  title: string;
  videoId?: string | null;
};

export function VideoCard({
  category,
  duration,
  hint,
  level,
  publishedLabel,
  sourceType,
  sourceUrl,
  thumbnailUrl,
  title,
  videoId
}: VideoCardProps) {
  return (
    <Card className="video-card" variant="glass">
      <div className="content-card__media">
        <YoutubeFacade
          sourceType={sourceType}
          sourceUrl={sourceUrl}
          thumbnailUrl={thumbnailUrl}
          title={title}
          videoId={videoId}
        />
      </div>
      <div className="content-card__meta">
        <Badge variant="info">{category}</Badge>
        {level ? <Badge variant="level">{level}</Badge> : null}
      </div>
      <h3>{title}</h3>
      <div className="content-card__footer">
        <div className="video-meta">
          <span>{publishedLabel}</span>
          <span>{duration}</span>
        </div>
      </div>
      {hint ? <p className="content-card__description">{hint}</p> : null}
    </Card>
  );
}

type ArticleCardProps = {
  category?: string;
  coverImageUrl?: string | null;
  excerpt: string;
  href: string;
  publishedLabel: string;
  readTime?: string;
  tags?: string[];
  title: string;
};

export function ArticleCard({
  category,
  coverImageUrl,
  excerpt,
  href,
  publishedLabel,
  readTime,
  tags,
  title
}: ArticleCardProps) {
  return (
    <Card className="article-card" variant="glass">
      {coverImageUrl ? (
        <div className="article-card__cover">
          <img alt="" loading="lazy" src={coverImageUrl} />
        </div>
      ) : null}
      <div className="content-card__meta">
        {category ? <Badge variant="premium">{category}</Badge> : null}
        {(tags ?? []).slice(0, 2).map((tag) => (
          <Badge key={tag} variant="info">
            {tag}
          </Badge>
        ))}
      </div>
      <h3>{title}</h3>
      <p>{excerpt}</p>
      <div className="content-card__footer">
        <div className="article-meta">
          <span>{publishedLabel}</span>
          {readTime ? <span>{readTime}</span> : null}
        </div>
        <Button href={href} variant="ghost">
          Lire <ArrowRight size={16} />
        </Button>
      </div>
    </Card>
  );
}

type MasterclassCardProps = {
  ctaHref: string;
  ctaLabel: string;
  description: string;
  durationLabel: string;
  formatLabel: string;
  instructorName: string;
  priceLabel: string;
  scheduledLabel: string;
  statusLabel: string;
  statusVariant: "premium" | "warning";
  title: string;
};

export function MasterclassCard({
  ctaHref,
  ctaLabel,
  description,
  durationLabel,
  formatLabel,
  instructorName,
  priceLabel,
  scheduledLabel,
  statusLabel,
  statusVariant,
  title
}: MasterclassCardProps) {
  return (
    <Card className="masterclass-card" variant="glass">
      <div className="content-card__meta">
        <Badge variant={statusVariant}>{statusLabel}</Badge>
        <Badge variant="info">{formatLabel}</Badge>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="masterclass-meta">
        <span>
          <CalendarDays size={14} /> {scheduledLabel}
        </span>
        <span>
          <Clock3 size={14} /> {durationLabel}
        </span>
        <span>
          <UserRound size={14} /> {instructorName}
        </span>
      </div>
      <strong className="metric-value" style={{ fontSize: "2.1rem" }}>
        {priceLabel}
      </strong>
      <Button href={ctaHref} variant={statusVariant === "warning" ? "accent" : "outline"}>
        {ctaLabel} {statusVariant === "warning" ? <ArrowRight size={16} /> : <PlayCircle size={16} />}
      </Button>
    </Card>
  );
}

type BenefitCardProps = {
  description: string;
  icon: LucideIcon;
  kicker?: string;
  title: string;
};

export function BenefitCard({ description, icon: Icon, kicker, title }: BenefitCardProps) {
  return (
    <Card className="benefit-card" variant="glass">
      <span className="benefit-icon">
        <Icon size={22} />
      </span>
      {kicker ? <span className="content-card__eyebrow">{kicker}</span> : null}
      <h3>{title}</h3>
      <p>{description}</p>
    </Card>
  );
}

type TestimonialCardProps = {
  location: string;
  name: string;
  quote: string;
  role: string;
};

export function TestimonialCard({ location, name, quote, role }: TestimonialCardProps) {
  return (
    <Card className="testimonial-card" variant="glass">
      <Badge variant="premium">Temoignage</Badge>
      <p>&quot;{quote}&quot;</p>
      <div className="content-card__footer">
        <div>
          <strong>{name}</strong>
          <p className="muted">{role}</p>
        </div>
        <div className="article-meta">
          <span>
            <MapPin size={14} /> {location}
          </span>
        </div>
      </div>
    </Card>
  );
}

type StepCardProps = {
  description: string;
  step: string;
  title: string;
};

export function StepCard({ description, step, title }: StepCardProps) {
  return (
    <Card className="step-card" variant="glass">
      <Badge variant="premium">{step}</Badge>
      <h3>{title}</h3>
      <p>{description}</p>
    </Card>
  );
}

type ProofCardProps = {
  detail: string;
  label: string;
  value: string;
};

export function ProofCard({ detail, label, value }: ProofCardProps) {
  return (
    <Card className="proof-card" variant="glass">
      <strong className="metric-value">{value}</strong>
      <h3>{label}</h3>
      <p>{detail}</p>
    </Card>
  );
}

type ResourceCardProps = {
  description: string;
  href: string;
  title: string;
};

export function ResourceCard({ description, href, title }: ResourceCardProps) {
  return (
    <Card className="resource-card" variant="glass">
      <Badge variant="premium">Guide</Badge>
      <h3>{title}</h3>
      <p>{description}</p>
      <Link className="ds-button ds-button--outline ds-button--md" href={href}>
        Ouvrir <ArrowRight size={16} />
      </Link>
    </Card>
  );
}
