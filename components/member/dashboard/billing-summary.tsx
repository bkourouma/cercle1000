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
      <Badge variant="premium">Paiement</Badge>
      <h2>Derniere transaction</h2>
      <p className="muted">
        {latestTransaction
          ? `${latestTransaction.amount} ${latestTransaction.currency} - ${latestTransaction.status}`
          : "Aucune transaction enregistree pour le moment."}
      </p>
      {referralSummary ? (
        <p className="muted">
          Code parrainage {referralSummary.referralCode} - {referralSummary.qualifiedCount} filleul(s)
          qualifie(s), {referralSummary.rewardedCount} recompense(s) accordee(s).
        </p>
      ) : null}
    </Card>
  );
}
