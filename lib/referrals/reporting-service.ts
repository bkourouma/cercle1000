import type { ReferralReportQuery } from "@/lib/validation/referrals";
import { referralRepository } from "@/lib/referrals/referral-repository";
import { getRewardStatusLabel, getReferralStatusLabel } from "@/lib/referrals/status";

export async function getReferralAdminReport(filters: ReferralReportQuery) {
  const items = await referralRepository.listAdminAttributions({
    from: filters.from ? new Date(`${filters.from}T00:00:00.000Z`) : undefined,
    referrerId: filters.referrerId,
    rewardStatus: filters.rewardStatus,
    status: filters.status,
    to: filters.to ? new Date(`${filters.to}T23:59:59.999Z`) : undefined
  });

  return {
    summary: {
      capturedCount: items.length,
      grantedRewardCount: items.flatMap((item) => item.rewardOutcomes).filter((reward) =>
        ["granted", "used"].includes(reward.status)
      ).length,
      qualifiedCount: items.filter((item) => item.status === "qualified").length
    },
    items: items.map((item) => ({
      activeRuleName: item.appliedRule?.name ?? "Regle par defaut",
      id: item.id,
      qualifiedAt: item.qualifiedAt?.toISOString() ?? null,
      referredLabel:
        `${item.referred.profile?.firstName ?? ""} ${item.referred.profile?.lastName ?? ""}`.trim() ||
        item.referred.email,
      referrerLabel:
        `${item.referrer.profile?.firstName ?? ""} ${item.referrer.profile?.lastName ?? ""}`.trim() ||
        item.referrer.email,
      rewardStatuses: item.rewardOutcomes.map((reward) => getRewardStatusLabel(reward.status)),
      status: getReferralStatusLabel(item.status)
    }))
  };
}
