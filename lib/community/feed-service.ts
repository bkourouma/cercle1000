import { communityRepository } from "@/lib/community/community-repository";

export async function getCommunityFeed(topicSlug?: string) {
  const [topics, posts] = await Promise.all([
    communityRepository.listTopics(),
    communityRepository.getFeed(topicSlug)
  ]);

  return {
    items: posts.map((post) => ({
      authorLabel: communityRepository.mapAuthorLabel(post.author),
      body: post.body,
      id: post.id,
      lastActivityAt: post.lastActivityAt.toISOString(),
      latestReplies: post.replies.slice(-3).map((reply) => ({
        authorLabel: communityRepository.mapAuthorLabel(reply.author),
        body: reply.body,
        id: reply.id,
        visibilityStatus: reply.visibilityStatus
      })),
      replyCount: post.replies.length,
      title: post.title,
      topics: post.topicLinks.map((link) => ({
        id: link.topic.id,
        name: link.topic.name,
        slug: link.topic.slug
      })),
      visibilityStatus: post.visibilityStatus
    })),
    topics: topics.map((topic) => ({
      description: topic.description,
      id: topic.id,
      name: topic.name,
      slug: topic.slug
    }))
  };
}

export async function getCommunityHighlights(limit = 3) {
  const posts = await communityRepository.listPostsForDashboard(limit);
  return posts.map((post) => ({
    authorLabel: communityRepository.mapAuthorLabel(post.author),
    id: post.id,
    replyCount: post.replies.length,
    title: post.title,
    topicNames: post.topicLinks.map((link) => link.topic.name)
  }));
}
