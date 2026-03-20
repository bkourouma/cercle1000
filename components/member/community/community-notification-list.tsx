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
      <h2>Notifications communaute</h2>
      <div className="feed-list">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={item.id}>
              <strong>{item.type}</strong>
              <p className="muted">{item.payloadSummary}</p>
              {item.actionUrl ? (
                <Button href={item.actionUrl} size="sm" variant="ghost">
                  Ouvrir la discussion
                </Button>
              ) : null}
            </div>
          ))
        ) : (
          <p className="muted">Aucune notification de communaute pour le moment.</p>
        )}
      </div>
    </Card>
  );
}
