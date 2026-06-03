import { BookOpenCheck, Compass, Trophy } from "lucide-react";

import { Card } from "@/components/ui/card";
import { CircularProgress, ProgressBar } from "@/components/ui/progress";

type LearningSummaryProps = {
  activeCourseCount?: number;
  completedLessons?: number;
  progressPercent: number;
};

export function LearningSummary({
  activeCourseCount = 0,
  completedLessons = 0,
  progressPercent
}: LearningSummaryProps) {
  return (
    <Card className="learning-summary-card">
      <div className="learning-summary-card__layout">
        <div className="learning-summary-card__visual">
          <CircularProgress value={progressPercent} />
        </div>

        <div className="learning-summary-card__content">
          <h2>Progression globale</h2>
          <p className="muted">
            Vous avez déjà complété {progressPercent}% de votre parcours actif. Continuez pendant
            que l&apos;elan est encore chaud.
          </p>

          <div className="learning-summary-card__stats">
            <div>
              <BookOpenCheck size={16} />
              <strong>{activeCourseCount}</strong>
              <span className="muted">parcours actifs</span>
            </div>
            <div>
              <Trophy size={16} />
              <strong>{completedLessons}</strong>
              <span className="muted">leçons complétées</span>
            </div>
            <div>
              <Compass size={16} />
              <strong>{Math.max(100 - progressPercent, 0)}%</strong>
              <span className="muted">reste à conquérir</span>
            </div>
          </div>

          <ProgressBar label="Progression globale" value={progressPercent} />
        </div>
      </div>
    </Card>
  );
}
