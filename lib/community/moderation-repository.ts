import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";

export const moderationRepository = {
  async listReviewItems() {
    const [posts, replies, moderationActions] = await Promise.all([
      db.communityPost.findMany({
        include: {
          author: {
            include: {
              profile: true
            }
          },
          topicLinks: {
            include: {
              topic: true
            }
          }
        },
        orderBy: [{ lastActivityAt: "desc" }],
        take: 25
      }),
      db.communityReply.findMany({
        include: {
          author: {
            include: {
              profile: true
            }
          },
          post: true
        },
        orderBy: [{ publishedAt: "desc" }],
        take: 25
      }),
      db.communityModerationAction.count()
    ]);

    return {
      moderationActions,
      posts,
      replies
    };
  },

  async createPostModerationAction(input: {
    actionType: "hide" | "restore";
    actedByUserId: string;
    postId: string;
    reason: string;
  }) {
    const post = await db.communityPost.findUnique({
      where: { id: input.postId }
    });

    if (!post) {
      throw new NotFoundError("Community post not found.");
    }

    const visibilityStatus = input.actionType === "hide" ? "hidden" : "published";

    await db.communityPost.update({
      where: { id: input.postId },
      data: {
        visibilityStatus
      }
    });

    return db.communityModerationAction.create({
      data: {
        actionType: input.actionType,
        actedByUserId: input.actedByUserId,
        postId: input.postId,
        reason: input.reason,
        targetType: "post"
      }
    });
  },

  async createReplyModerationAction(input: {
    actionType: "hide" | "restore";
    actedByUserId: string;
    reason: string;
    replyId: string;
  }) {
    const reply = await db.communityReply.findUnique({
      where: { id: input.replyId }
    });

    if (!reply) {
      throw new NotFoundError("Community reply not found.");
    }

    const visibilityStatus = input.actionType === "hide" ? "hidden" : "published";

    await db.communityReply.update({
      where: { id: input.replyId },
      data: {
        visibilityStatus
      }
    });

    return db.communityModerationAction.create({
      data: {
        actionType: input.actionType,
        actedByUserId: input.actedByUserId,
        reason: input.reason,
        replyId: input.replyId,
        targetType: "reply"
      }
    });
  }
};
