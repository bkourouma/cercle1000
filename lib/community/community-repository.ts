import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";
import { BadRequestError, NotFoundError } from "@/lib/errors";

const topicInclude = {} satisfies Prisma.CommunityTopicInclude;

const replyInclude = {
  author: {
    include: {
      profile: true
    }
  }
} satisfies Prisma.CommunityReplyInclude;

const postInclude = {
  author: {
    include: {
      profile: true
    }
  },
  replies: {
    where: {
      visibilityStatus: "published"
    },
    include: replyInclude,
    orderBy: [{ publishedAt: "asc" }]
  },
  topicLinks: {
    include: {
      topic: true
    }
  }
} satisfies Prisma.CommunityPostInclude;

function mapAuthorLabel(input: {
  email: string;
  profile?: { firstName: string; lastName: string } | null;
}) {
  const label = `${input.profile?.firstName ?? ""} ${input.profile?.lastName ?? ""}`.trim();
  return label || input.email;
}

export const communityRepository = {
  async listTopics() {
    return db.communityTopic.findMany({
      where: {
        status: "published"
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
  },

  async getFeed(topicSlug?: string) {
    return db.communityPost.findMany({
      where: {
        topicLinks: topicSlug
          ? {
              some: {
                topic: {
                  slug: topicSlug
                }
              }
            }
          : undefined,
        visibilityStatus: "published"
      },
      include: postInclude,
      orderBy: [{ lastActivityAt: "desc" }]
    });
  },

  async findPostById(postId: string) {
    return db.communityPost.findUnique({
      where: { id: postId },
      include: postInclude
    });
  },

  async createPost(authorUserId: string, input: { body: string; title: string; topicSlugs: string[] }) {
    const topics = await db.communityTopic.findMany({
      where: {
        slug: {
          in: input.topicSlugs
        },
        status: "published"
      }
    });

    if (!topics.length) {
      throw new BadRequestError("At least one valid topic is required.");
    }

    return db.communityPost.create({
      data: {
        authorUserId,
        body: input.body,
        title: input.title,
        topicLinks: {
          create: topics.map((topic) => ({
            topicId: topic.id
          }))
        }
      },
      include: postInclude
    });
  },

  async createReply(authorUserId: string, postId: string, input: { body: string }) {
    const post = await db.communityPost.findUnique({
      where: { id: postId }
    });

    if (!post || post.visibilityStatus !== "published") {
      throw new NotFoundError("Community post not found.");
    }

    const reply = await db.communityReply.create({
      data: {
        authorUserId,
        body: input.body,
        postId
      },
      include: replyInclude
    });

    await db.communityPost.update({
      where: { id: postId },
      data: {
        lastActivityAt: new Date()
      }
    });

    return reply;
  },

  async listPostsForDashboard(limit = 3) {
    return db.communityPost.findMany({
      where: {
        visibilityStatus: "published"
      },
      include: postInclude,
      orderBy: [{ lastActivityAt: "desc" }],
      take: limit
    });
  },

  async listMentionCandidates(handles: string[]) {
    const users = await db.user.findMany({
      where: {
        status: "active"
      },
      include: {
        profile: true
      }
    });

    const normalized = new Set(handles.map((item) => item.toLowerCase()));

    return users.filter((user) => {
      const emailHandle = user.email.split("@")[0]?.toLowerCase() ?? "";
      const fullNameHandle = `${user.profile?.firstName ?? ""}.${user.profile?.lastName ?? ""}`
        .replace(/\s+/g, "")
        .toLowerCase();

      return normalized.has(emailHandle) || normalized.has(fullNameHandle);
    });
  },

  mapAuthorLabel
};
