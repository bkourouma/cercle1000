import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { SectionWrapper } from "@/components/ui/section-wrapper";

const modules = [
  {
    title: "Fondamentaux IA",
    level: "Niveau 1",
    description: "Comprendre l'IA appliquée, ses usages concrets et les repères essentiels pour démarrer."
  },
  {
    title: "Productivite & prompts",
    level: "Niveau 2",
    description: "Créer des workflows métier plus rapides avec des templates et routines immédiatement activables."
  },
  {
    title: "Systemes premium",
    level: "Niveau 3",
    description: "Structurer une offre, produire plus vite et renforcer sa proposition de valeur avec l'IA."
  }
];

const timeline = [
  {
    title: "Découverte guidée",
    description: "Parcours d'entrée, ressources gratuites et premières victoires rapides."
  },
  {
    title: "Application métier",
    description: "Prompts, ateliers et usages concrets par métier ou secteur."
  },
  {
    title: "Exécution avancée",
    description: "Certifications, templates premium et activation business."
  }
];

export default function ProgramPage() {
  return (
    <>
      <PageHeader
        badge="Programme"
        breadcrumb="Accueil / Programme"
        subtitle="Trois niveaux pour passer de la découverte à l'exécution rentable, sans rupture d'expérience."
        title="Un programme structuré pour transformer la curiosité en résultats."
      />

      <SectionWrapper>
        <div className="section-stack">
          <div className="offer-grid">
            {modules.map((module) => (
              <Card key={module.title} variant="glass">
                <Badge variant="new">{module.level}</Badge>
                <h2>{module.title}</h2>
                <p className="muted">{module.description}</p>
              </Card>
            ))}
          </div>

          <div className="timeline">
            {timeline.map((item) => (
              <div key={item.title} className="timeline-item">
                <Card variant="glass">
                  <h3>{item.title}</h3>
                  <p className="muted">{item.description}</p>
                </Card>
              </div>
            ))}
          </div>

          <Button href="/inscription" variant="accent">
            Rejoindre le programme
          </Button>
        </div>
      </SectionWrapper>
    </>
  );
}
