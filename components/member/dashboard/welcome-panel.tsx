import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function WelcomePanel() {
  return (
    <Card variant="glass">
      <Badge variant="new">Bienvenue</Badge>
      <h1>Bonjour Awa, votre parcours est pret.</h1>
      <p className="muted">
        Finalisez votre profil, lancez votre premier module et debloquez les ressources
        recommandees pour votre metier.
      </p>
    </Card>
  );
}
