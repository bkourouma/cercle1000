import { SettingsForm } from "@/components/member/settings-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <>
      <Card variant="glass">
        <Badge variant="premium">Paramètres</Badge>
        <h1>Votre profil membre</h1>
        <p className="muted">Mettez à jour vos informations avec les mêmes champs, contrastes et rayons que partout ailleurs.</p>
      </Card>
      <SettingsForm />
    </>
  );
}
