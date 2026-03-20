import { Card } from "@/components/ui/card";

export function ReferralActivityList(props: {
  items: Array<{
    id: string;
    milestoneMessage: string;
    qualifiedAt: string | null;
    referredMemberLabel: string;
    rewardStatuses: string[];
    status: string;
  }>;
}) {
  return (
    <Card>
      <h2>Activite de parrainage</h2>
      <div className="feed-list">
        {props.items.length ? (
          props.items.map((item) => (
            <div key={item.id}>
              <strong>{item.referredMemberLabel}</strong>
              <p className="muted">{item.status}</p>
              <p className="muted">{item.milestoneMessage}</p>
              <p className="muted">
                Recompenses: {item.rewardStatuses.length ? item.rewardStatuses.join(", ") : "Aucune"}
              </p>
            </div>
          ))
        ) : (
          <p className="muted">Aucun parrainage enregistre pour le moment.</p>
        )}
      </div>
    </Card>
  );
}
