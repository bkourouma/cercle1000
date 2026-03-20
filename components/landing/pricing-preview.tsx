import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

const plans = [
  {
    name: "Découverte",
    price: "0 XOF",
    description: "Entrée gratuite pour découvrir la plateforme.",
    features: ["Cours d'introduction", "Newsletter exclusive", "Accès communauté limitée"]
  },
  {
    name: "Pro",
    price: "15 000 XOF",
    description: "Le coeur de l'expérience premium du Cercle.",
    features: ["Parcours complets", "Ateliers live", "Mobile Money et carte"],
    highlighted: true
  },
  {
    name: "Expert",
    price: "45 000 XOF",
    description: "Accompagnement renforcé et certifications avancées.",
    features: ["Coaching de groupe", "Templates exclusifs", "Préparation certification"]
  }
];

export function PricingPreview() {
  return (
    <SectionWrapper bg="darker">
      <div className="section-stack">
        <div>
          <span className="eyebrow">Tarifs</span>
          <h2>Des offres lisibles, immédiatement comparables et perçues comme premium.</h2>
        </div>
        <div className="pricing-grid">
          {plans.map((plan) => (
            <Card key={plan.name} variant={plan.highlighted ? "highlighted" : "default"}>
              {plan.highlighted ? <Badge variant="premium">Plan recommande</Badge> : null}
              <h3>{plan.name}</h3>
              <div className="pricing-card__price">
                {plan.price}
                <span>/mois</span>
              </div>
              <p className="muted">{plan.description}</p>
              <ul className="feature-list">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check color="var(--color-primary-light)" size={18} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button href="/tarifs" variant={plan.highlighted ? "accent" : "outline"}>
                Explorer
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
