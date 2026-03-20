import { getRecentAdminActivity } from "@/lib/admin/activity-service";
import { getAdminMetrics } from "@/lib/admin/metrics-service";
import { requireSession } from "@/lib/auth/server-auth";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default async function AdminAnalyticsPage() {
  await requireSession("admin");
  const [metrics, activity] = await Promise.all([getAdminMetrics(), getRecentAdminActivity()]);

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <Badge variant="premium">Analytics</Badge>
        <h1>Analytics et activite</h1>
        <p className="muted">
          Les indicateurs melangent acquisition, revenus, progression d&apos;apprentissage et
          maintenant sante communautaire.
        </p>
      </Card>
      <div className="member-summary-grid">
        {Object.entries(metrics).map(([label, value]) => (
          <Card key={label}>
            <span className="muted">{label}</span>
            <strong className="metric-value">{value}</strong>
          </Card>
        ))}
      </div>
      <Card>
        <h2>Activite recente</h2>
        <div className="feed-list">
          {activity.length ? (
            activity.map((item) => (
              <p key={item} className="muted">
                {item}
              </p>
            ))
          ) : (
            <p className="muted">Aucune activite admin recente.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
