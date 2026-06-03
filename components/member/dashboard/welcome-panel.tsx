import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";

type WelcomePanelProps = {
  activeCourse?: {
    lessonTitle: string;
    progressPercent: number;
    title: string;
  } | null;
  name?: string | null;
};

export function WelcomePanel({ activeCourse, name }: WelcomePanelProps) {
  const firstName = name?.split(" ")[0];

  return (
    <Card className="dashboard-hero" variant="highlighted">
      <div className="dashboard-hero__copy">
        <span className="eyebrow">Continuer</span>
        <h1>{firstName ? `Bonjour ${firstName}` : "Bonjour"}, votre progression continue.</h1>
        <p className="muted">
          Gardez le rythme avec une prochaine action claire, des ressources bien agencées et une
          lecture immédiate de votre avancée.
        </p>
        <div className="button-row">
          <Button href="/mes-cours" variant="primary">
            Reprendre le parcours <ArrowRight size={16} />
          </Button>
          <Button href="/communaute" variant="secondary">
            Voir la communauté
          </Button>
        </div>
      </div>

      <div className="dashboard-hero__resume">
        <div className="dashboard-hero__resume-card">
          <div className="dashboard-hero__resume-top">
            <Sparkles size={18} />
            <span>Reprise recommandée</span>
          </div>
          <strong>{activeCourse?.title ?? "Votre prochain module premium"}</strong>
          <p className="muted">
            {activeCourse
              ? `Dernière leçon : ${activeCourse.lessonTitle}`
              : "Finalisez votre profil, lancez un module et activez vos premiers résultats."}
          </p>
          <ProgressBar label="Progression du cours" value={activeCourse?.progressPercent ?? 18} />
        </div>
      </div>
    </Card>
  );
}
