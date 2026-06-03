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
      <Badge variant="premium">Accès premium</Badge>
      <h2>
        {hasPremium
          ? "Vos droits premium sont actifs."
          : "Débloquez les modules réservés et les ateliers payants."}
      </h2>
      <p className="muted">
        {hasPremium
          ? "Votre dernier paiement confirmé vous donne accès aux expériences premium et aux événements réservés."
          : "Les confirmations de paiement activent automatiquement vos droits."}
      </p>
    </Card>
  );
}
