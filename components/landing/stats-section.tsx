import { Globe, GraduationCap, Target } from "lucide-react";

import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

const stats = [
  {
    icon: Globe,
    label: "Audience structurée",
    value: "1 000 membres",
    description: "Une ambition de communauté sélective et activée autour de l'IA appliquée."
  },
  {
    icon: GraduationCap,
    label: "Progression claire",
    value: "3 niveaux",
    description: "Un parcours pédagogique pour aller de la découverte à l'exécution rentable."
  },
  {
    icon: Target,
    label: "Formats utiles",
    value: "Cours + live + ressources",
    description: "Le bon mix entre theorie, pratique et activation commerciale."
  }
];

export function StatsSection() {
  return (
    <SectionWrapper>
      <div className="section-stack">
        <div className="section-heading">
          <span className="eyebrow">Pourquoi ca fonctionne</span>
      <h2>Une architecture d&apos;offre qui guide chaque membre vers la bonne prochaine étape.</h2>
          <p className="muted">
        Chaque bloc de l&apos;expérience aide à comprendre la valeur, à se projeter et à agir.
          </p>
        </div>
        <div className="stats-grid">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <Card key={item.label} variant="glass">
                <div className="icon-badge">
                  <Icon size={22} />
                </div>
                <span className="muted">{item.label}</span>
                <strong className="metric-value" style={{ fontSize: "2rem" }}>
                  {item.value}
                </strong>
                <p className="muted">{item.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}
