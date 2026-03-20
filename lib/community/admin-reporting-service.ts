import { moderationRepository } from "@/lib/community/moderation-repository";
import { getCommunityMetrics } from "@/lib/community/metrics-service";
import { communityRepository } from "@/lib/community/community-repository";
import { getCommunityVisibilityLabel } from "@/lib/community/status";

export async function getAdminCommunityReport() {
  const [metrics, review] = await Promise.all([
    getCommunityMetrics(),
    moderationRepository.listReviewItems()
  ]);

  return {
    items: [
      ...review.posts.map((post) => ({
        authorLabel: communityRepository.mapAuthorLabel(post.author),
        preview: post.body.slice(0, 140),
        targetId: post.id,
        targetType: "post" as const,
        visibilityStatus: getCommunityVisibilityLabel(post.visibilityStatus)
      })),
      ...review.replies.map((reply) => ({
        authorLabel: communityRepository.mapAuthorLabel(reply.author),
        preview: reply.body.slice(0, 140),
        targetId: reply.id,
        targetType: "reply" as const,
        visibilityStatus: getCommunityVisibilityLabel(reply.visibilityStatus)
      }))
    ].slice(0, 30),
    summary: metrics
  };
}
