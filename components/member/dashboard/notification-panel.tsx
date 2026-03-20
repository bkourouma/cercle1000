import { notifications } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function NotificationPanel() {
  return (
    <Card>
      <Badge variant="warning">Alertes</Badge>
      <h2>Centre de notifications</h2>
      <div className="feed-list">
        {notifications.map((item) => (
          <div key={item.id} className="muted">
            {item.type} - {item.status}
          </div>
        ))}
      </div>
    </Card>
  );
}
