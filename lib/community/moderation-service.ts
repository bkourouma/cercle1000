import { moderationRepository } from "@/lib/community/moderation-repository";
import { logCommunityModeration } from "@/lib/community/audit-service";

export async function moderateCommunityItem(input: {
  actionType: "hide" | "restore";
  actorUserId: string;
  reason: string;
  targetId: string;
  targetType: "post" | "reply";
}) {
  const action =
    input.targetType === "post"
      ? await moderationRepository.createPostModerationAction({
          actionType: input.actionType,
          actedByUserId: input.actorUserId,
          postId: input.targetId,
          reason: input.reason
        })
      : await moderationRepository.createReplyModerationAction({
          actionType: input.actionType,
          actedByUserId: input.actorUserId,
          reason: input.reason,
          replyId: input.targetId
        });

  await logCommunityModeration({
    actionType: input.actionType,
    actorUserId: input.actorUserId,
    reason: input.reason,
    targetId: input.targetId,
    targetType: input.targetType
  });

  return action;
}
