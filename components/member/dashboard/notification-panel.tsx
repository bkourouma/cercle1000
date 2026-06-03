import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function NotificationPanel(props: {
  items: Array<{
    actionUrl?: string | null;
    createdAt?: Date;
    id: string;
    payloadSummary: string;
    status: string;
    type: string;
  }>;
  title?: string;
}) {
  return (
    <Card>
      <div className="panel-header">
        <Badge dot variant="warning">
          Alertes
        </Badge>
        <h2>{props.title ?? "Centre de notifications"}</h2>
      </div>
      <div className="feed-list">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={item.id} className="feed-row">
              <div>
                <strong>{item.type}</strong>
                <p className="muted">{item.payloadSummary}</p>
                <p className="muted">
                  {item.status}
                  {item.createdAt ? ` - ${item.createdAt.toLocaleString("fr-FR")}` : ""}
                </p>
              </div>
              {item.actionUrl ? (
                <Button href={item.actionUrl} size="sm" variant="ghost">
                  Ouvrir
                </Button>
              ) : null}
            </div>
          ))
        ) : (
          <p className="muted">Aucune notification a afficher.</p>
        )}
      </div>
    </Card>
  );
}
