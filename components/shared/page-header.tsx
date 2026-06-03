import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { SectionWrapper } from "@/components/ui/section-wrapper";

type PageHeaderProps = {
  actions?: ReactNode;
  badge?: string;
  breadcrumb?: string;
  subtitle: string;
  title: string;
};

export function PageHeader({
  actions,
  badge,
  breadcrumb,
  subtitle,
  title
}: PageHeaderProps) {
  return (
    <SectionWrapper bg="darker" className="page-header">
      <div className="page-header__panel">
        {breadcrumb ? <div className="page-header__breadcrumbs">{breadcrumb}</div> : null}
        {badge ? <Badge dot variant="premium">{badge}</Badge> : null}
        <h1 className="page-header__title">{title}</h1>
        <p className="page-header__subtitle">{subtitle}</p>
        {actions ? <div className="page-header__actions">{actions}</div> : null}
      </div>
    </SectionWrapper>
  );
}
