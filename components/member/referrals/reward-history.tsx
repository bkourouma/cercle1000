import { Card } from "@/components/ui/card";

export function RewardHistory(props: {
  items: Array<{
    audience: string;
    createdAt: string;
    rewardLabel: string;
    status: string;
    statusReason: string | null;
  }>;
}) {
  return (
    <Card>
      <h2>Historique des recompenses</h2>
      <div className="feed-list">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={`${item.audience}-${item.createdAt}-${item.rewardLabel}`}>
              <strong>{item.rewardLabel}</strong>
              <p className="muted">{item.audience}</p>
              <p className="muted">
                {item.status} - {item.statusReason ?? "Sans precision supplementaire"}
              </p>
            </div>
          ))
        ) : (
          <p className="muted">Aucune recompense de parrainage pour le moment.</p>
        )}
      </div>
    </Card>
  );
}
