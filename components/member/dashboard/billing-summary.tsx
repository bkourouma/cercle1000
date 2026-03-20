import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type BillingSummaryProps = {
  latestTransaction?: {
    amount: number;
    currency: string;
    status: string;
  } | null;
};

export function BillingSummary({ latestTransaction }: BillingSummaryProps) {
  return (
    <Card>
      <Badge variant="premium">Paiement</Badge>
      <h2>Derniere transaction</h2>
      <p className="muted">
        {latestTransaction
          ? `${latestTransaction.amount} ${latestTransaction.currency} - ${latestTransaction.status}`
          : "Aucune transaction enregistree pour le moment."}
      </p>
    </Card>
  );
}
