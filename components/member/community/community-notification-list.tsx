import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CommunityNotificationList(props: {
  items: Array<{
    actionUrl?: string | null;
    id: string;
    payloadSummary: string;
    type: string;
  }>;
}) {
  return (
    <Card>
      <div className="panel-header">
        <Badge dot variant="warning">
          Réponses & mentions
        </Badge>
        <h2>Notifications communauté</h2>
      </div>
      <div className="feed-list">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={item.id} className="feed-row">
              <div>
                <strong>{item.type}</strong>
                <p className="muted">{item.payloadSummary}</p>
              </div>
              {item.actionUrl ? (
                <Button href={item.actionUrl} size="sm" variant="ghost">
                  Ouvrir
                </Button>
              ) : null}
            </div>
          ))
        ) : (
          <p className="muted">Aucune notification de communauté pour le moment.</p>
        )}
      </div>
    </Card>
  );
}
