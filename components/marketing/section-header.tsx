import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  action?: ReactNode;
  className?: string;
  description?: string;
  eyebrow?: string;
  title: ReactNode;
};

export function SectionHeader({
  action,
  className,
  description,
  eyebrow,
  title
}: SectionHeaderProps) {
  const hasAction = Boolean(action);

  return (
    <div className={cn("section-header", hasAction && "section-header--split", className)}>
      <div className="section-header__content">
        {eyebrow ? <span className="section-header__eyebrow">{eyebrow}</span> : null}
        <h2>{title}</h2>
        {description ? <p className="section-header__description">{description}</p> : null}
      </div>
      {action ? <div className="section-header__aside">{action}</div> : null}
    </div>
  );
}
