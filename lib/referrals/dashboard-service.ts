import { referralRepository } from "@/lib/referrals/referral-repository";
import { getReferralMilestoneMessage, getReferralStatusLabel, getRewardStatusLabel } from "@/lib/referrals/status";
import { mapRewardHistoryItem } from "@/lib/referrals/reward-service";
import { getReferralShareContext } from "@/lib/referrals/share-service";

export async function getMemberReferralDashboard(userId: string) {
  const [share, referrals, rewards] = await Promise.all([
    getReferralShareContext(userId),
    referralRepository.listAttributionsForReferrer(userId),
    referralRepository.listRewardsForUser(userId)
  ]);

  const referralItems = referrals.map((item) => ({
    id: item.id,
    milestoneMessage: getReferralMilestoneMessage({
      qualifyingPaymentStatus: item.qualifyingPayment?.status,
      rewardStatuses: item.rewardOutcomes.map((reward) => reward.status),
      status: item.status
    }),
    qualifiedAt: item.qualifiedAt?.toISOString() ?? null,
    referredMemberLabel:
      `${item.referred.profile?.firstName ?? ""} ${item.referred.profile?.lastName ?? ""}`.trim() ||
      item.referred.email,
    rewardStatuses: item.rewardOutcomes.map((reward) => getRewardStatusLabel(reward.status)),
    status: getReferralStatusLabel(item.status)
  }));

  return {
    referralCode: share.referralCode,
    shareLink: share.shareLink,
    summary: {
      invitedCount: referrals.length,
      pendingCount: referrals.filter((item) => item.status === "pending_qualification").length,
      qualifiedCount: referrals.filter((item) => item.status === "qualified").length,
      rewardedCount: rewards.filter((item) => item.status === "granted" || item.status === "used").length
    },
    referrals: referralItems,
    rewards: rewards.map((reward) =>
      mapRewardHistoryItem({
        beneficiaryRole: reward.beneficiaryRole,
        createdAt: reward.createdAt,
        rewardType: reward.rewardType,
        rewardValue: reward.rewardValue,
        status: reward.status,
        statusReason: reward.statusReason
      })
    )
  };
}
