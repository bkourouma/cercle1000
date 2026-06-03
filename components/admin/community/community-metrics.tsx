import { Card } from "@/components/ui/card";

export function CommunityMetrics(props: {
  metrics: {
    activeContributors: number;
    hiddenItems: number;
    moderationActions: number;
    postCount: number;
    replyCount: number;
  };
}) {
  return (
    <div className="member-summary-grid">
      <Card>
        <span className="muted">Publications</span>
        <strong className="metric-value">{props.metrics.postCount}</strong>
      </Card>
      <Card>
        <span className="muted">Réponses</span>
        <strong className="metric-value">{props.metrics.replyCount}</strong>
      </Card>
      <Card>
        <span className="muted">Contributeurs</span>
        <strong className="metric-value">{props.metrics.activeContributors}</strong>
      </Card>
      <Card>
        <span className="muted">Modérations</span>
        <strong className="metric-value">{props.metrics.moderationActions}</strong>
      </Card>
      <Card>
        <span className="muted">Éléments masqués</span>
        <strong className="metric-value">{props.metrics.hiddenItems}</strong>
      </Card>
    </div>
  );
}
