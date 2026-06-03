import { Handshake, Layers3, ShieldCheck } from "lucide-react";

import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

const values = [
  {
    icon: Layers3,
    title: "Clarté pédagogique",
    description: "Chaque écran du produit doit guider l'action, pas demander un effort d'interprétation."
  },
  {
    icon: ShieldCheck,
    title: "Expérience premium",
    description: "Dark-first, hiérarchie nette, signaux de confiance visibles et continuité graphique de bout en bout."
  },
  {
    icon: Handshake,
    title: "Activation business",
    description: "Le contenu n'est pas isolé : il conduit vers les offres, événements et certifications."
  }
];

export function ValuesSection() {
  return (
    <SectionWrapper bg="darker">
      <div className="section-stack">
        <div className="section-heading">
          <span className="eyebrow">Valeurs</span>
          <h2>Une identité visuelle cohérente au service d&apos;une perception haut de gamme.</h2>
        </div>
        <div className="feature-grid">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <Card key={value.title} variant="glass">
                <div className="icon-badge icon-badge--accent">
                  <Icon size={22} />
                </div>
                <h3>{value.title}</h3>
                <p className="muted">{value.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}
