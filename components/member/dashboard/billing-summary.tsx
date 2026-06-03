import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type BillingSummaryProps = {
  latestTransaction?: {
    amount: number;
    currency: string;
    status: string;
  } | null;
  referralSummary?: {
    qualifiedCount: number;
    referralCode: string;
    rewardedCount: number;
  } | null;
};

export function BillingSummary({ latestTransaction, referralSummary }: BillingSummaryProps) {
  return (
    <Card>
      <div className="panel-header">
        <Badge dot variant="premium">
          Paiement
        </Badge>
        <h2>Dernière transaction</h2>
      </div>

      <div className="member-summary-grid member-summary-grid--compact">
        <div className="metric-tile">
          <span className="muted">Montant</span>
          <strong>{latestTransaction ? `${latestTransaction.amount} ${latestTransaction.currency}` : "--"}</strong>
        </div>
        <div className="metric-tile">
          <span className="muted">Statut</span>
          <strong>{latestTransaction?.status ?? "Aucune transaction"}</strong>
        </div>
        <div className="metric-tile">
          <span className="muted">Code parrainage</span>
          <strong>{referralSummary?.referralCode ?? "--"}</strong>
        </div>
      </div>

      {referralSummary ? (
        <p className="muted">
          {referralSummary.qualifiedCount} filleul(s) qualifié(s), {referralSummary.rewardedCount} récompense(s)
          accordée(s).
        </p>
      ) : (
        <p className="muted">Aucune transaction enregistrée pour le moment.</p>
      )}
    </Card>
  );
}
