import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  actions?: ReactNode;
  badge?: string;
  className?: string;
  description: string;
  eyebrow?: string;
  id?: string;
  stats?: ReactNode;
  title: ReactNode;
  visual?: ReactNode;
};

export function PageHero({
  actions,
  badge,
  className,
  description,
  eyebrow,
  id,
  stats,
  title,
  visual
}: PageHeroProps) {
  return (
    <SectionWrapper bg="accent" className={cn("page-hero", className)} id={id}>
      <div className="page-hero__surface">
        <div className="page-hero__grid">
          <div className="page-hero__copy">
            {badge ? (
              <Badge dot variant="premium">
                {badge}
              </Badge>
            ) : null}
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
            <h1 className="display-title">{title}</h1>
            <p className="lead">{description}</p>
            {actions ? <div className="page-hero__actions">{actions}</div> : null}
            {stats}
          </div>
          <div className="page-hero__visual">{visual}</div>
        </div>
      </div>
    </SectionWrapper>
  );
}
