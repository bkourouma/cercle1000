import { revalidatePath } from "next/cache";

import { ReferralReportTable, ReferralRuleForm } from "@/components/admin/referrals";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireSession } from "@/lib/auth/server-auth";
import { applyReferralAdjustment } from "@/lib/referrals/adjustment-service";
import { getReferralAdminReport } from "@/lib/referrals/reporting-service";
import { listReferralRules, upsertReferralRule } from "@/lib/referrals/rule-admin-service";
import { referralAdjustmentSchema, referralRuleSchema } from "@/lib/validation/referrals";

export default async function AdminReferralsPage() {
  await requireSession("admin");
  const [rules, report] = await Promise.all([listReferralRules(), getReferralAdminReport({})]);

  async function saveRuleAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = referralRuleSchema.parse(Object.fromEntries(formData.entries()));
    await upsertReferralRule(payload, session.user!.id);
    revalidatePath("/admin/referrals");
    revalidatePath("/admin/analytics");
  }

  async function adjustmentAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const payload = referralAdjustmentSchema.parse(Object.fromEntries(formData.entries()));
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
  }

  return (
    <div className="content-stack">
      <ReferralRuleForm action={saveRuleAction} />

      <Card>
        <h2>Regles actives et archivees</h2>
        <div className="feed-list">
          {rules.map((rule) => (
            <div key={rule.id}>
              <strong>{rule.name}</strong>
              <p className="muted">
                {rule.status} - {rule.eligibleOfferScope} - {rule.referrerBenefitType}:{" "}
                {rule.referrerBenefitValue}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <ReferralReportTable items={report.items} />

      <Card variant="glass">
        <h2>Ajustement manuel</h2>
        <form action={adjustmentAction} className="form-stack">
          <Input label="ID parrainage" name="referralId" />
          <Input label="ID recompense (optionnel)" name="targetRewardId" />
          <Input
            label="Cible"
            name="targetType"
            type="select"
            defaultValue="referral"
            options={[
              { label: "Parrainage", value: "referral" },
              { label: "Recompense", value: "reward" }
            ]}
          />
          <Input
            label="Action"
            name="actionType"
            type="select"
            defaultValue="revoke"
            options={[
              { label: "Approve", value: "approve" },
              { label: "Grant", value: "grant" },
              { label: "Cancel", value: "cancel" },
              { label: "Revoke", value: "revoke" },
              { label: "Restore", value: "restore" }
            ]}
          />
          <Input label="Raison" name="reason" type="textarea" />
          <Button type="submit">Appliquer l'ajustement</Button>
        </form>
      </Card>
    </div>
  );
}
