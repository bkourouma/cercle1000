import { communityRepository } from "@/lib/community/community-repository";
import { sendCommunityMentionNotifications, sendCommunityReplyNotification } from "@/lib/community/notification-service";

export async function createCommunityPost(
  authorUserId: string,
  payload: { body: string; title: string; topicSlugs: string[] }
) {
  const post = await communityRepository.createPost(authorUserId, payload);
  const authorLabel = communityRepository.mapAuthorLabel(post.author);

  await sendCommunityMentionNotifications({
    actorLabel: authorLabel,
    authorUserId,
    body: payload.body,
    postId: post.id,
    postTitle: post.title
  });

  return post;
}

export async function createCommunityReply(authorUserId: string, postId: string, payload: { body: string }) {
  const post = await communityRepository.findPostById(postId);

  if (!post) {
    throw new Error("Community post not found.");
  }

  const reply = await communityRepository.createReply(authorUserId, postId, payload);
  const actorLabel = communityRepository.mapAuthorLabel(reply.author);

  if (post.authorUserId !== authorUserId) {
    await sendCommunityReplyNotification({
      actorLabel,
      authorUserId: post.authorUserId,
      postId: post.id,
      postTitle: post.title
    });
  }

  await sendCommunityMentionNotifications({
    actorLabel,
    authorUserId,
    body: payload.body,
    postId: post.id,
    postTitle: post.title,
    replyId: reply.id
  });

  return reply;
}
