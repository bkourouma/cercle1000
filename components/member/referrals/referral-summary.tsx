import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function ReferralSummary(props: {
  referralCode: string;
  shareLink: string;
  summary: {
    invitedCount: number;
    pendingCount: number;
    qualifiedCount: number;
    rewardedCount: number;
  };
}) {
  return (
    <Card variant="highlighted">
      <Badge variant="premium">Parrainage</Badge>
      <h1>Invitez et suivez vos filleuls</h1>
      <p className="muted">
        Partagez votre lien, accompagnez le premier achat et suivez vos récompenses.
      </p>
      <div className="feed-list">
        <p>
          <strong>Code :</strong> {props.referralCode}
        </p>
        <p className="muted">{props.shareLink}</p>
        <p className="muted">
          {props.summary.invitedCount} invités - {props.summary.pendingCount} en attente -{" "}
          {props.summary.qualifiedCount} qualifiés - {props.summary.rewardedCount} récompensés
        </p>
      </div>
    </Card>
  );
}
