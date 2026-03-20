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
        <span className="muted">Posts</span>
        <strong className="metric-value">{props.metrics.postCount}</strong>
      </Card>
      <Card>
        <span className="muted">Reponses</span>
        <strong className="metric-value">{props.metrics.replyCount}</strong>
      </Card>
      <Card>
        <span className="muted">Contributeurs</span>
        <strong className="metric-value">{props.metrics.activeContributors}</strong>
      </Card>
      <Card>
        <span className="muted">Moderations</span>
        <strong className="metric-value">{props.metrics.moderationActions}</strong>
      </Card>
      <Card>
        <span className="muted">Elements masques</span>
        <strong className="metric-value">{props.metrics.hiddenItems}</strong>
      </Card>
    </div>
  );
}
