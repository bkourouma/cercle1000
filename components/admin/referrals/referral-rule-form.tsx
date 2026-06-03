import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ReferralRuleSubmitButton } from "@/components/admin/referrals/referral-rule-submit-button";

const referrerBenefitTypeOptions = [
  { label: "Crédit de croissance", value: "growth_credit" },
  { label: "Accompagnement offert", value: "coaching_credit" },
  { label: "Accès offert", value: "access_credit" }
];

const referredBenefitTypeOptions = [
  { label: "Bonus de bienvenue", value: "welcome_bonus" },
  { label: "Remise d'inscription", value: "signup_discount" },
  { label: "Accès découverte", value: "trial_access" }
];

const reversalPolicyOptions = [
  { label: "Révoquer si remboursement", value: "revoke_on_refund" }
];

export function ReferralRuleForm(props: {
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <Card className="admin-referral-form-card" variant="glass">
      <span className="admin-card-kicker">Nouvelle règle</span>
      <h2>Créer une règle de parrainage</h2>
      <p className="muted">
        Définissez l’offre couverte, le statut de diffusion et les avantages accordés au parrain
        et au filleul.
      </p>

      <form action={props.action} className="form-stack admin-referral-form">
        <Input
          hint="Nom interne ou commercial visible dans le back-office."
          label="Nom de la règle"
          name="name"
          placeholder="Offre premium printemps"
        />
        <Input
          hint="Ajoutez un contexte court pour l’équipe administrative."
          label="Description"
          name="description"
          placeholder="Règle appliquée aux campagnes premium et aux offres saisonnières."
          type="textarea"
        />

        <div className="admin-referral-form__grid admin-referral-form__grid--balanced">
          <Input
            hint="Saisissez * pour toutes les offres, ou le slug d'une offre précise."
            label="Portée de l’offre"
            name="eligibleOfferScope"
            placeholder="* ou slug-offre-premium"
          />
          <Input
            hint="Choisissez si la règle reste en brouillon, active ou archivée."
            label="Statut"
            name="status"
            options={[
              { label: "Brouillon", value: "draft" },
              { label: "Active", value: "active" },
              { label: "Archivée", value: "archived" }
            ]}
            type="select"
          />
          <Input
            hint="Si le paiement du filleul est remboursé, le parrainage et les récompenses sont retirés."
            label="Règle en cas de remboursement"
            name="reversalPolicy"
            options={reversalPolicyOptions}
            type="select"
          />
        </div>

        <div className="admin-referral-form__grid">
          <Input
            hint="Type de récompense accordée au membre qui invite."
            label="Type d’avantage parrain"
            name="referrerBenefitType"
            options={referrerBenefitTypeOptions}
            type="select"
          />
          <Input
            hint="Texte affiché ou montant attribué au parrain."
            label="Valeur parrain"
            name="referrerBenefitValue"
            placeholder="Exemple : 25 000 FCFA de crédit de parrainage"
          />
          <Input
            hint="Type d'avantage accordé au nouveau membre invité."
            label="Type d’avantage filleul"
            name="referredBenefitType"
            options={referredBenefitTypeOptions}
            type="select"
          />
        </div>

        <Input
          hint="Texte affiché ou montant attribué au filleul."
          label="Valeur filleul"
          name="referredBenefitValue"
          placeholder="Exemple : 15 000 FCFA de remise ou -10% sur la première offre"
        />

        <div className="admin-referral-form__actions">
          <ReferralRuleSubmitButton />
        </div>
      </form>
    </Card>
  );
}
