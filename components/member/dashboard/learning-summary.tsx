import { Card } from "@/components/ui/card";

type LearningSummaryProps = {
  progressPercent: number;
};

export function LearningSummary({ progressPercent }: LearningSummaryProps) {
  return (
    <Card>
      <h2>Progression globale</h2>
      <p className="muted">Vous avez deja complete {progressPercent}% de votre parcours actif.</p>
      <div className="progress-track">
        <span style={{ width: `${progressPercent}%` }} />
      </div>
    </Card>
  );
}
