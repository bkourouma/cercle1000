import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function SettingsForm() {
  return (
    <div className="two-column">
      <Card variant="glass">
        <div className="section-stack">
          <div className="button-row" style={{ alignItems: "center" }}>
            <Avatar fallback="AW" size="lg" />
            <div>
              <strong>Awa Konan</strong>
              <p className="muted">Membre Pro</p>
            </div>
          </div>
          <Button variant="outline">Mettre a jour l&apos;avatar</Button>
          <p className="muted">PNG ou JPG. Image carrée recommandée pour un affichage cohérent dans tout l'espace membre.</p>
        </div>
      </Card>

      <Card>
        <form className="form-stack">
          <Input label="Prenom" name="firstName" placeholder="Awa" />
          <Input label="Nom" name="lastName" placeholder="Konan" />
          <Input label="Email" name="email" placeholder="awa@cercle1000.local" type="email" />
          <Input
            label="Pays"
            name="country"
            options={[
              { label: "Cote d'Ivoire", value: "ci" },
              { label: "Senegal", value: "sn" },
              { label: "Cameroun", value: "cm" }
            ]}
            type="select"
          />
          <Input
            label="Bio"
            name="bio"
            placeholder="Décrivez votre activité et vos objectifs avec l'IA."
            type="textarea"
          />
          <Button type="submit">Enregistrer les modifications</Button>
        </form>
      </Card>
    </div>
  );
}
