import { revalidatePath } from "next/cache";

import { CommunityMetrics, ModerationQueue } from "@/components/admin/community";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getAdminCommunityReport } from "@/lib/community/admin-reporting-service";
import { moderationActionSchema } from "@/lib/validation/community";
import { moderateCommunityItem } from "@/lib/community/moderation-service";

function getFallbackModerationReason(actionType: string) {
  return actionType === "restore"
    ? "Restauration depuis la file de moderation."
    : "Masquage depuis la file de moderation.";
}

export default async function AdminCommunityPage() {
  await requireSession("admin");
  const report = await getAdminCommunityReport();

  async function moderationAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const targetId = String(formData.get("targetId") ?? "");
    const targetTypeValue = String(formData.get("targetType") ?? "");
    const actionType = String(formData.get("actionType") ?? "");
    const reason =
      String(formData.get("reason") ?? "").trim() || getFallbackModerationReason(actionType);
    const payload = moderationActionSchema.parse({
      actionType,
      reason
    });

    if (targetTypeValue !== "post" && targetTypeValue !== "reply") {
      throw new Error("Invalid moderation target type.");
    }

    await moderateCommunityItem({
      actionType: payload.actionType,
      actorUserId: session.user!.id,
      reason: payload.reason,
      targetId,
      targetType: targetTypeValue
    });

    revalidatePath("/admin/community");
    revalidatePath("/admin");
    revalidatePath("/communaute");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
  }

  return (
    <div className="content-stack admin-community-page">
      <Card variant="highlighted">
        <Badge variant="premium">Opérations communauté</Badge>
        <h1>Modérer et suivre la santé du fil</h1>
        <p className="muted">
          Cette vue réunit les volumes d&apos;activité, les contributions masquées et les actions
          de modération utiles à l&apos;équipe d&apos;administration.
        </p>
      </Card>

      <CommunityMetrics metrics={report.summary} />
      <ModerationQueue action={moderationAction} items={report.items} />
    </div>
  );
}
