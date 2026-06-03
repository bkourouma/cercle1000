import { getNewsletterMetrics } from "@/lib/newsletter/service";

export async function getAdminMetrics() {
  const { db } = await import("@/lib/db");

  const [
    users,
    premiumMembers,
    revenues,
    averageProgress,
    courses,
    resources,
    offers,
    events,
    qualifiedReferrals,
    grantedReferralRewards,
    communityPosts,
    communityReplies,
    communityModerations,
    communityHiddenPosts,
    communityHiddenReplies,
    communityContributors,
    confirmedEventRegistrations,
    waitlistedEventRegistrations,
    publishedReplays,
    pendingApplications,
    approvedMembers,
    newsletterMetrics,
    videos
  ] =
    await Promise.all([
      db.user.count(),
      db.user.count({
        where: {
          OR: [{ primaryRole: "member_premium" }, { entitlements: { some: { status: "active" } } }]
        }
      }),
      db.paymentTransaction.aggregate({
        _sum: { amount: true },
        where: { status: "confirmed" }
      }),
      db.lessonProgress.aggregate({
        _avg: { progressPercent: true }
      }),
      db.course.count(),
      db.resource.count(),
      db.offer.count(),
      db.event.count(),
      db.referralAttribution.count({
        where: { status: "qualified" }
      }),
      db.referralRewardOutcome.count({
        where: {
          status: {
            in: ["granted", "used"]
          }
        }
      }),
      db.communityPost.count(),
      db.communityReply.count(),
      db.communityModerationAction.count(),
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
          OR: [{ communityPosts: { some: {} } }, { communityReplies: { some: {} } }]
        }
      }),
      db.eventRegistration.count({
        where: {
          status: {
            in: ["confirmed", "attended", "missed"]
          }
        }
      }),
      db.eventRegistration.count({
        where: {
          status: "waitlisted"
        }
      }),
      db.event.count({
        where: {
          replayPublishedAt: {
            not: null
          }
        }
      }),
      db.application.count({
        where: { status: "pending" }
      }),
      db.user.count({
        where: { memberStatus: "approved" }
      }),
      getNewsletterMetrics(),
      db.video.count()
    ]);

  return {
    users,
    premiumMembers,
    revenues: `${Number(revenues._sum.amount ?? 0).toLocaleString("fr-FR")} XOF`,
    courseCompletionRate: `${Math.round(averageProgress._avg.progressPercent ?? 0)}%`,
    courses,
    resources,
    offers,
    events,
    qualifiedReferrals,
    grantedReferralRewards,
    communityPosts,
    communityReplies,
    communityModerations,
    communityHiddenItems: communityHiddenPosts + communityHiddenReplies,
    communityContributors,
    confirmedEventRegistrations,
    waitlistedEventRegistrations,
    publishedReplays,
    pendingApplications,
    approvedMembers,
    newsletterSubscribers: newsletterMetrics.total,
    confirmedNewsletterSubscribers: newsletterMetrics.confirmed,
    videos
  };
}
