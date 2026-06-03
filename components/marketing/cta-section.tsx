import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

type CTASectionProps = {
  actions?: ReactNode;
  description: string;
  eyebrow?: string;
  form?: ReactNode;
  id?: string;
  note?: string;
  title: ReactNode;
};

export function CTASection({
  actions,
  description,
  eyebrow,
  form,
  id,
  note,
  title
}: CTASectionProps) {
  return (
    <SectionWrapper bg="accent" id={id}>
      <Card variant="highlighted">
        <div className="cta-panel__grid">
          <div className="section-stack" style={{ gap: "1rem" }}>
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
            <h2>{title}</h2>
            <p className="lead">{description}</p>
            {note ? <p className="cta-panel__note">{note}</p> : null}
            {actions ? <div className="button-row">{actions}</div> : null}
          </div>
          {form ? <div className="cta-panel__form">{form}</div> : null}
        </div>
      </Card>
    </SectionWrapper>
  );
}
