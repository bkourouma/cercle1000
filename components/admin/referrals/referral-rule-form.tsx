import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ReferralRuleForm(props: {
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <Card variant="glass">
      <h2>Nouvelle regle de parrainage</h2>
      <form action={props.action} className="form-stack">
        <Input label="Nom" name="name" />
        <Input label="Description" name="description" type="textarea" />
        <Input label="Portee offre" name="eligibleOfferScope" defaultValue="*" />
        <Input label="Statut" name="status" type="select" defaultValue="draft" options={[
          { label: "Draft", value: "draft" },
          { label: "Active", value: "active" },
          { label: "Archived", value: "archived" }
        ]} />
        <Input label="Benefice parrain" name="referrerBenefitType" defaultValue="growth_credit" />
        <Input label="Valeur parrain" name="referrerBenefitValue" defaultValue="Credit de parrainage" />
        <Input label="Benefice filleul" name="referredBenefitType" defaultValue="welcome_bonus" />
        <Input label="Valeur filleul" name="referredBenefitValue" defaultValue="Bonus de bienvenue" />
        <Input label="Politique de reversal" name="reversalPolicy" defaultValue="revoke_on_refund" />
        <Button type="submit">Enregistrer la regle</Button>
      </form>
    </Card>
  );
}
