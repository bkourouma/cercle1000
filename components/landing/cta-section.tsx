import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

export function CtaSection() {
  return (
    <SectionWrapper bg="accent">
      <Card variant="highlighted">
        <div className="two-column">
          <div className="section-stack" style={{ gap: "1rem" }}>
      <span className="eyebrow">Prêt à passer au niveau supérieur</span>
      <h2>Une expérience unifiée, premium et sans page oubliée.</h2>
            <p className="muted">
        Landing, offres, événements, connexion, dashboard, espace membre : tout respire la
        même marque.
            </p>
          </div>
          <div className="button-row" style={{ alignItems: "center", justifyContent: "flex-start" }}>
            <Button href="/inscription" size="lg" variant="primary">
        Créer mon compte
            </Button>
            <Button href="/connexion" size="lg" variant="secondary">
        Accéder à mon espace <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </Card>
    </SectionWrapper>
  );
}
