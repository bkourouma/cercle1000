import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { DeleteReferralRuleForm, ReferralReportTable, ReferralRuleForm } from "@/components/admin/referrals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireSession } from "@/lib/auth/server-auth";
import { applyReferralAdjustment } from "@/lib/referrals/adjustment-service";
import { getReferralAdminReport } from "@/lib/referrals/reporting-service";
import { deleteReferralRule, listReferralRules, upsertReferralRule } from "@/lib/referrals/rule-admin-service";
import { referralAdjustmentSchema, referralRuleSchema } from "@/lib/validation/referrals";

function humanizeToken(value: string) {
  return value
    .split("_")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

function getRuleStatusLabel(status: string) {
  switch (status) {
    case "active":
      return "Active";
    case "archived":
      return "Archivée";
    case "draft":
      return "Brouillon";
    default:
      return humanizeToken(status);
  }
}

function getRuleStatusVariant(status: string) {
  switch (status) {
    case "active":
      return "success" as const;
    case "draft":
      return "warning" as const;
    default:
      return "default" as const;
  }
}

function getOfferScopeLabel(scope: string) {
  return scope === "*" ? "Toutes les offres" : `Offre ciblée : ${scope}`;
}

function getReversalPolicyLabel(policy: string) {
  switch (policy) {
    case "revoke_on_refund":
      return "Révocation en cas de remboursement";
    default:
      return humanizeToken(policy);
  }
}

function getBenefitTypeLabel(type: string) {
  switch (type) {
    case "access_credit":
      return "Accès offert";
    case "coaching_credit":
      return "Accompagnement offert";
    case "growth_credit":
      return "Crédit de croissance";
    case "signup_discount":
      return "Remise d'inscription";
    case "trial_access":
      return "Accès découverte";
    case "welcome_bonus":
      return "Bonus de bienvenue";
    default:
      return humanizeToken(type);
  }
}

function getSearchParamValue(
  params: Record<string, string | string[] | undefined>,
  key: string
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

type AdminReferralsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminReferralsPage({ searchParams }: AdminReferralsPageProps) {
  await requireSession("admin");
  const params = (await searchParams) ?? {};
  const formResetToken =
    typeof params.saved === "string"
      ? params.saved
      : typeof params.deleted === "string"
        ? params.deleted
        : "initial";
  const adjustmentReferralId = getSearchParamValue(params, "adjustReferralId") ?? "";
  const adjustmentRewardId = getSearchParamValue(params, "adjustRewardId") ?? "";
  const adjustmentTargetType =
    getSearchParamValue(params, "adjustTargetType") === "reward" ? "reward" : "referral";
  const [rules, report] = await Promise.all([listReferralRules(), getReferralAdminReport({})]);
  const activeRulesCount = rules.filter((rule) => rule.status === "active").length;
  const archivedRulesCount = rules.filter((rule) => rule.status === "archived").length;

  async function saveRuleAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = referralRuleSchema.parse(Object.fromEntries(formData.entries()));
    await upsertReferralRule(payload, session.user!.id);
    revalidatePath("/admin/referrals");
    revalidatePath("/admin");
    redirect(`/admin/referrals?saved=${Date.now()}`);
  }

  async function deleteRuleAction(formData: FormData) {
    "use server";

    await requireSession("admin");
    const ruleId = String(formData.get("ruleId") ?? "");
    await deleteReferralRule(ruleId);
    revalidatePath("/admin/referrals");
    revalidatePath("/admin");
    redirect(`/admin/referrals?deleted=${Date.now()}`);
  }

  async function adjustmentAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = referralAdjustmentSchema.parse({
      actionType: String(formData.get("actionType") ?? ""),
      reason: String(formData.get("reason") ?? ""),
      targetRewardId: String(formData.get("targetRewardId") ?? "").trim() || undefined,
      targetType: String(formData.get("targetType") ?? "")
    });
    await applyReferralAdjustment({
      actionType: payload.actionType,
      actorUserId: session.user!.id,
      reason: payload.reason,
      referralId: String(formData.get("referralId") ?? ""),
      targetRewardId: payload.targetRewardId,
      targetType: payload.targetType
    });
    revalidatePath("/admin/referrals");
    revalidatePath("/referrals");
    redirect(`/admin/referrals?adjusted=${Date.now()}#ajustement-manuel`);
  }

  return (
    <div className="content-stack admin-referrals-page">
      <Card className="admin-dashboard-hero admin-referral-hero" variant="highlighted">
        <div className="admin-dashboard-hero__layout">
          <div className="admin-dashboard-hero__copy">
            <Badge dot variant="premium">
              Parrainage
            </Badge>
            <div className="section-stack">
              <h1>Programme de parrainage</h1>
              <p className="muted">
                Configurez les règles, suivez les qualifications et ajustez les récompenses
                depuis une vue claire, compacte et opérationnelle.
              </p>
            </div>
          </div>

          <div className="admin-dashboard-hero__facts">
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Règles actives</span>
              <strong>{activeRulesCount}</strong>
              <span className="muted">{archivedRulesCount} archivées prêtes à être réactivées.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Parrainages suivis</span>
              <strong>{report.summary.capturedCount}</strong>
              <span className="muted">{report.summary.qualifiedCount} qualifiés à date.</span>
            </div>
            <div className="admin-dashboard-hero__fact">
              <span className="admin-card-kicker">Récompenses attribuées</span>
              <strong>{report.summary.grantedRewardCount}</strong>
              <span className="muted">Récompenses accordées ou déjà utilisées.</span>
            </div>
          </div>
        </div>
      </Card>

      <ReferralRuleForm action={saveRuleAction} key={`referral-rule-form-${formResetToken}`} />

      <Card className="admin-detail-panel" variant="glass">
        <span className="admin-card-kicker">Configuration</span>
        <div className="card-row">
          <div className="section-stack" style={{ gap: "0.35rem" }}>
            <h2>Règles actives et archivées</h2>
            <p className="muted">
              Visualisez rapidement le périmètre de chaque règle, son statut et les avantages
              prévus pour le parrain et le filleul.
            </p>
          </div>
          <Badge variant="info">{rules.length} règle(s)</Badge>
        </div>

        <div className="admin-referral-rule-list">
          {rules.length ? (
            rules.map((rule) => (
              <div className="admin-referral-rule-item" key={rule.id}>
                <section className="admin-referral-rule-item__line">
                  <div className="admin-referral-rule-item__summary">
                    <div className="admin-referral-rule-item__heading">
                      <strong>{rule.name}</strong>
                      <Badge variant={getRuleStatusVariant(rule.status)}>
                        {getRuleStatusLabel(rule.status)}
                      </Badge>
                    </div>
                    <p className="muted">{rule.description || "Aucune description renseignée."}</p>
                  </div>

                  <div className="admin-referral-rule-item__meta">
                    <span className="admin-referral-chip">
                      {getOfferScopeLabel(rule.eligibleOfferScope)}
                    </span>
                    <span className="admin-referral-chip">
                      {getReversalPolicyLabel(rule.reversalPolicy)}
                    </span>
                  </div>

                  <div className="admin-referral-inline-detail">
                    <span>Avantage parrain</span>
                    <strong>
                      {getBenefitTypeLabel(rule.referrerBenefitType)} : {rule.referrerBenefitValue}
                    </strong>
                  </div>

                  <div className="admin-referral-inline-detail">
                    <span>Avantage filleul</span>
                    <strong>
                      {getBenefitTypeLabel(rule.referredBenefitType)} : {rule.referredBenefitValue}
                    </strong>
                  </div>

                  <div className="admin-referral-rule-item__actions">
                    <DeleteReferralRuleForm
                      action={deleteRuleAction}
                      ruleId={rule.id}
                      ruleName={rule.name}
                    />
                  </div>
                </section>
              </div>
            ))
          ) : (
            <div className="admin-referral-rule-item">
              <strong>Aucune règle enregistrée</strong>
              <p className="muted">
                Créez une première règle pour activer ou tester votre programme de parrainage.
              </p>
            </div>
          )}
        </div>
      </Card>

      <ReferralReportTable items={report.items} />

      <Card className="admin-referral-adjustment-card" id="ajustement-manuel" variant="glass">
        <span className="admin-card-kicker">Ajustements</span>
        <h2>Ajustement manuel</h2>
        <p className="muted">
          Utilisez ce formulaire pour approuver, attribuer, annuler, révoquer ou restaurer un
          dossier en gardant une trace claire du motif.
        </p>

        <form action={adjustmentAction} className="form-stack admin-referral-form">
          <div className="admin-referral-form__grid admin-referral-form__grid--balanced">
            <Input
              hint="Identifiant interne du dossier de parrainage."
              label="ID du parrainage"
              name="referralId"
              placeholder="ref_..."
              defaultValue={adjustmentReferralId}
            />
            <Input
              hint="À renseigner uniquement pour agir sur une récompense."
              label="ID de la récompense (optionnel)"
              name="targetRewardId"
              placeholder="rew_..."
              defaultValue={adjustmentRewardId}
            />
            <Input
              hint="Choisissez si l’action vise le parrainage ou une récompense liée."
              label="Cible"
              name="targetType"
              type="select"
              defaultValue={adjustmentTargetType}
              options={[
                { label: "Parrainage", value: "referral" },
                { label: "Récompense", value: "reward" }
              ]}
            />
          </div>

          <Input
            hint="Choisissez l’action à appliquer au dossier ciblé."
            label="Action"
            name="actionType"
            type="select"
            defaultValue="revoke"
            options={[
              { label: "Approuver", value: "approve" },
              { label: "Attribuer", value: "grant" },
              { label: "Annuler", value: "cancel" },
              { label: "Révoquer", value: "revoke" },
              { label: "Restaurer", value: "restore" }
            ]}
          />
          <Input
            hint="Ce motif sera conservé dans l’historique d’ajustement."
            label="Motif de l’ajustement"
            name="reason"
            placeholder="Expliquez la raison de cette intervention."
            type="textarea"
          />

          <div className="admin-referral-form__actions">
            <Button type="submit">Appliquer l’ajustement</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
