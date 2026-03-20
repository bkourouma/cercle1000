import { getRewardStatusLabel } from "@/lib/referrals/status";

export function buildRewardSnapshot(input: {
  referredBenefitType: string;
  referredBenefitValue: string;
  referrerBenefitType: string;
  referrerBenefitValue: string;
  ruleId: string | null;
  ruleName: string;
}) {
  return {
    referredReward: {
      appliedRuleSnapshot: JSON.stringify({
        benefitType: input.referredBenefitType,
        benefitValue: input.referredBenefitValue,
        ruleId: input.ruleId,
        ruleName: input.ruleName
      }),
      rewardType: input.referredBenefitType,
      rewardValue: input.referredBenefitValue,
      statusReason: `Accorde par la regle ${input.ruleName}`
    },
    referrerReward: {
      appliedRuleSnapshot: JSON.stringify({
        benefitType: input.referrerBenefitType,
        benefitValue: input.referrerBenefitValue,
        ruleId: input.ruleId,
        ruleName: input.ruleName
      }),
      rewardType: input.referrerBenefitType,
      rewardValue: input.referrerBenefitValue,
      statusReason: `Accorde par la regle ${input.ruleName}`
    }
  };
}

export function mapRewardHistoryItem(input: {
  beneficiaryRole: "referred_member" | "referrer";
  createdAt: Date;
  rewardType: string;
  rewardValue: string;
  status: Parameters<typeof getRewardStatusLabel>[0];
  statusReason: string | null;
}) {
  return {
    audience: input.beneficiaryRole === "referrer" ? "Vous" : "Le filleul",
    createdAt: input.createdAt.toISOString(),
    rewardLabel: `${input.rewardType}: ${input.rewardValue}`,
    status: getRewardStatusLabel(input.status),
    statusReason: input.statusReason
  };
}
