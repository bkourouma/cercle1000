"use client";

import { Check } from "lucide-react";
import { useMemo, useState } from "react";

import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type PricingPlan = {
  description: string;
  features: readonly string[];
  highlighted: boolean;
  name: string;
  price: number;
  suffix: string;
};

type FeatureRow = [label: string, free: boolean, pro: boolean, expert: boolean];

const pricingMatrix = {
  monthly: [
    {
      name: "Decouverte",
      price: 0,
      suffix: "/mois",
      description: "Premiers contenus, acces libre et decouverte de l'ecosysteme.",
      features: [
        "Bibliotheque d'introduction",
        "Acces aux actualites",
        "Invitation aux evenements publics"
      ],
      highlighted: false
    },
    {
      name: "Pro",
      price: 15000,
      suffix: "/mois",
      description: "Le meilleur equilibre pour apprendre, pratiquer et avancer vite.",
      features: ["Cours premium", "Ateliers live", "Communaute privee", "Paiement Mobile Money"],
      highlighted: true
    },
    {
      name: "Expert",
      price: 45000,
      suffix: "/mois",
      description: "Accompagnement renforce pour deployer un vrai levier business.",
      features: [
        "Sessions de groupe",
        "Roadmaps personnalisees",
        "Preparation certification",
        "Support prioritaire"
      ],
      highlighted: false
    }
  ],
  yearly: [
    {
      name: "Decouverte",
      price: 0,
      suffix: "/an",
      description: "Le socle gratuit pour prendre ses marques.",
      features: ["Bibliotheque d'introduction", "Actualites", "Evenements publics"],
      highlighted: false
    },
    {
      name: "Pro",
      price: 150000,
      suffix: "/an",
      description: "Deux mois offerts et un acces prioritaire aux evenements premium.",
      features: ["Cours premium", "Ateliers live", "Communaute privee", "Paiement Mobile Money"],
      highlighted: true
    },
    {
      name: "Expert",
      price: 420000,
      suffix: "/an",
      description: "Parcours premium annuel et preparation aux certifications avancees.",
      features: [
        "Sessions de groupe",
        "Roadmaps personnalisees",
        "Preparation certification",
        "Support prioritaire"
      ],
      highlighted: false
    }
  ]
} as const satisfies Record<"monthly" | "yearly", readonly PricingPlan[]>;

const featureRows: FeatureRow[] = [
  ["Acces cours fondamentaux", true, true, true],
  ["Ateliers live", false, true, true],
  ["Communaute privee", false, true, true],
  ["Certifications", false, false, true]
];

export function PricingShowcase() {
  const [billingMode, setBillingMode] = useState<"monthly" | "yearly">("monthly");
  const plans = useMemo(() => pricingMatrix[billingMode], [billingMode]);

  return (
    <div className="section-stack">
      <div className="button-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div aria-label="Facturation" className="toggle-pill" role="tablist">
          <button
            className={billingMode === "monthly" ? "is-active" : undefined}
            onClick={() => setBillingMode("monthly")}
            type="button"
          >
            Mensuel
          </button>
          <button
            className={billingMode === "yearly" ? "is-active" : undefined}
            onClick={() => setBillingMode("yearly")}
            type="button"
          >
            Annuel
          </button>
        </div>
        <Badge variant="premium">Mobile Money disponible</Badge>
      </div>

      <div className="pricing-grid">
        {plans.map((plan) => (
          <Card key={plan.name} variant={plan.highlighted ? "highlighted" : "default"}>
            {plan.highlighted ? <Badge variant="premium">Pro recommande</Badge> : null}
            <h3>{plan.name}</h3>
            <div className="pricing-card__price">
              {plan.price.toLocaleString("fr-FR")} XOF
              <span>{plan.suffix}</span>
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
            <Button href="/inscription" variant={plan.highlighted ? "accent" : "outline"}>
              Choisir cette offre
            </Button>
          </Card>
        ))}
      </div>

      <div className="comparison-table">
        <table>
          <thead>
            <tr>
              <th>Fonctionnalite</th>
              <th>Decouverte</th>
              <th>Pro</th>
              <th>Expert</th>
            </tr>
          </thead>
          <tbody>
            {featureRows.map(([label, free, pro, expert]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{free ? <Check color="var(--color-primary-light)" size={18} /> : "—"}</td>
                <td>{pro ? <Check color="var(--color-primary-light)" size={18} /> : "—"}</td>
                <td>{expert ? <Check color="var(--color-primary-light)" size={18} /> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Accordion
        items={[
          {
            value: "faq-1",
            title: "Puis-je payer par Mobile Money ?",
            content:
              "Oui. Le plan Pro met le paiement Mobile Money en avant pour faciliter la conversion locale."
          },
          {
            value: "faq-2",
            title: "Puis-je commencer gratuitement ?",
            content:
              "Oui. L'offre Decouverte permet d'entrer dans l'ecosysteme et de tester le style pedagogique."
          },
          {
            value: "faq-3",
            title: "Le plan Expert inclut-il des certifications ?",
            content:
              "Oui. Il ouvre les parcours avances et la preparation aux validations de competences."
          }
        ]}
      />
    </div>
  );
}
