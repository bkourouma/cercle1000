import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

const journey = [
  {
    level: "01",
    title: "Découverte",
    badge: "Gratuit",
    description: "Comprendre les fondamentaux, identifier les cas d'usage pertinents et activer les premiers résultats."
  },
  {
    level: "02",
    title: "Productivité métier",
    badge: "Populaire",
    description: "Déployer des routines, prompts et templates directement utiles à son activité."
  },
  {
    level: "03",
    title: "Exécution premium",
    badge: "Expert",
    description: "Consolider son positionnement, participer aux ateliers et monétiser plus vite."
  }
];

export function JourneySection() {
  return (
    <SectionWrapper id="parcours">
      <div className="section-stack">
        <div className="section-heading section-heading--split">
          <div className="section-stack" style={{ gap: "0.75rem" }}>
            <span className="eyebrow">Parcours</span>
            <h2>Une montée en puissance progressive, visible et motivante.</h2>
          </div>
          <Button href="/programme" variant="outline">
            Voir le détail
          </Button>
        </div>

        <div className="timeline timeline--cards">
          {journey.map((step) => (
            <div key={step.level} className="timeline-item">
              <Card variant="glass">
                <div className="button-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{step.level}</strong>
                  <Badge
                    variant={
                      step.badge === "Gratuit"
                        ? "success"
                        : step.badge === "Populaire"
                          ? "premium"
                          : "warning"
                    }
                  >
                    {step.badge}
                  </Badge>
                </div>
                <h3>{step.title}</h3>
                <p className="muted">{step.description}</p>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
