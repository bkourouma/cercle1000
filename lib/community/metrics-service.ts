import { db } from "@/lib/db";

export async function getCommunityMetrics() {
  const [posts, replies, hiddenPosts, hiddenReplies, activeContributors, moderationActions] =
    await Promise.all([
      db.communityPost.count(),
      db.communityReply.count(),
      db.communityPost.count({
        where: {
          visibilityStatus: "hidden"
        }
      }),
      db.communityReply.count({
        where: {
          visibilityStatus: "hidden"
        }
      }),
      db.user.count({
        where: {
          OR: [
            {
              communityPosts: {
                some: {}
              }
            },
            {
              communityReplies: {
                some: {}
              }
            }
          ]
        }
      }),
      db.communityModerationAction.count()
    ]);

  return {
    activeContributors,
    hiddenItems: hiddenPosts + hiddenReplies,
    moderationActions,
    postCount: posts,
    replyCount: replies
  };
}
