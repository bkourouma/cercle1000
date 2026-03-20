import { revalidatePath } from "next/cache";

import { CommunityMetrics, ModerationQueue } from "@/components/admin/community";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { getAdminCommunityReport } from "@/lib/community/admin-reporting-service";
import { moderationActionSchema } from "@/lib/validation/community";
import { moderateCommunityItem } from "@/lib/community/moderation-service";

export default async function AdminCommunityPage() {
  await requireSession("admin");
  const report = await getAdminCommunityReport();

  async function moderationAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const targetId = String(formData.get("targetId") ?? "");
    const targetTypeValue = String(formData.get("targetType") ?? "");
    const payload = moderationActionSchema.parse({
      actionType: String(formData.get("actionType") ?? ""),
      reason: String(formData.get("reason") ?? "")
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
    revalidatePath("/admin/analytics");
    revalidatePath("/communaute");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");
  }

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <Badge variant="premium">Operations communaute</Badge>
        <h1>Moderer et suivre la sante du feed</h1>
        <p className="muted">
          Cette vue reunit les volumes d&apos;activite, les contributions masques et les actions
          de moderation utiles a l&apos;equipe admin.
        </p>
      </Card>

      <CommunityMetrics metrics={report.summary} />
      <ModerationQueue action={moderationAction} items={report.items} />
    </div>
  );
}
