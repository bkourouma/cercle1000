import type { ReferralReportQuery } from "@/lib/validation/referrals";
import { referralRepository } from "@/lib/referrals/referral-repository";
import { getRewardStatusLabel, getReferralStatusLabel } from "@/lib/referrals/status";

function formatMemberLabel(user: {
  email: string;
  profile?: { firstName: string; lastName: string } | null;
}) {
  return `${user.profile?.firstName ?? ""} ${user.profile?.lastName ?? ""}`.trim() || user.email;
}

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
    items: items.map((item) => {
      const referrerLabel = formatMemberLabel(item.referrer);
      const referredLabel = formatMemberLabel(item.referred);

      return {
        activeRuleName: item.appliedRule?.name ?? "Règle par défaut",
        id: item.id,
        qualifiedAt: item.qualifiedAt?.toISOString() ?? null,
        referredLabel,
        referrerLabel,
        rewardSummaries: item.rewardOutcomes.map((reward) => ({
          beneficiaryLabel:
            reward.beneficiaryRole === "referrer" ? referrerLabel : referredLabel,
          id: reward.id,
          rewardStatus: getRewardStatusLabel(reward.status),
          rewardValue: reward.rewardValue
        })),
        status: getReferralStatusLabel(item.status)
      };
    })
  };
}
