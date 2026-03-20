import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type AccessGateProps = {
  entitlements: Array<{
    resourceId: string;
    resourceScope: string;
    status: string;
  }>;
};

export function AccessGate({ entitlements }: AccessGateProps) {
  const hasPremium = entitlements.some(
    (item) => item.status === "active" && item.resourceScope === "membership"
  );

  return (
    <Card variant="highlighted">
      <Badge variant="premium">Acces premium</Badge>
      <h2>
        {hasPremium
          ? "Vos droits premium sont actifs."
          : "Debloquez les modules reserves et les ateliers payants."}
      </h2>
      <p className="muted">
        {hasPremium
          ? "Votre dernier paiement confirme vous donne acces aux experiences premium et aux evenements reserves."
          : "Les confirmations de paiement activent automatiquement vos droits."}
      </p>
    </Card>
  );
}
