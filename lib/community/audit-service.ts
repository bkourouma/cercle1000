import { queueNotification } from "@/lib/notifications/service";
import { logInfo } from "@/lib/logging";
import { buildModerationSummary } from "@/lib/community/status";

export async function logCommunityModeration(input: {
  actionType: "hide" | "restore";
  actorUserId: string;
  reason?: string;
  targetId: string;
  targetType: "post" | "reply";
}) {
  const summary = buildModerationSummary(input.actionType, input.targetType);

  logInfo(summary, {
    actedByUserId: input.actorUserId,
    reason: input.reason,
    targetId: input.targetId,
    targetType: input.targetType
  });

  await queueNotification({
    channel: "in_app",
    payloadSummary: input.reason ? `${summary}. Raison: ${input.reason}` : summary,
    referenceId: input.targetId,
    referenceType: `community_${input.targetType}`,
    type: "admin_community_moderation",
    userId: input.actorUserId
  });
}
