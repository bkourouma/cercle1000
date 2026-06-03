import { queueNotification } from "@/lib/notifications/service";
import { resolveMentionedUsers } from "@/lib/community/mention-service";

export async function sendCommunityReplyNotification(input: {
  actorLabel: string;
  authorUserId: string;
  postId: string;
  postTitle: string;
}) {
  return queueNotification({
    actionUrl: `/communaute?post=${input.postId}`,
    channel: "in_app",
    payloadSummary: `${input.actorLabel} a répondu à votre discussion "${input.postTitle}".`,
    referenceId: input.postId,
    referenceType: "community_post",
    type: "community_reply",
    userId: input.authorUserId
  });
}

export async function sendCommunityMentionNotifications(input: {
  actorLabel: string;
  authorUserId: string;
  body: string;
  postId: string;
  postTitle: string;
  replyId?: string;
}) {
  const mentionedUsers = await resolveMentionedUsers(input.body);

  return Promise.all(
    mentionedUsers
      .filter((user) => user.id !== input.authorUserId)
      .map((user) =>
        queueNotification({
          actionUrl: `/communaute?post=${input.postId}`,
          channel: "in_app",
          payloadSummary: `${input.actorLabel} vous a mentionné(e) dans "${input.postTitle}".`,
          referenceId: input.replyId ?? input.postId,
          referenceType: input.replyId ? "community_reply" : "community_post",
          type: "community_mention",
          userId: user.id
        })
      )
  );
}
