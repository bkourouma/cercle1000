import { ruleRepository } from "@/lib/referrals/rule-repository";
import type { ReferralRuleInput, ReferralRuleUpdateInput } from "@/lib/validation/referrals";

export async function listReferralRules() {
  return ruleRepository.listRules();
}

export async function upsertReferralRule(input: ReferralRuleInput, actorUserId: string) {
  return ruleRepository.upsertRule(
    {
      description: input.description,
      effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : undefined,
      effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : null,
      eligibleOfferScope: input.eligibleOfferScope,
      id: input.id,
      name: input.name,
      referredBenefitType: input.referredBenefitType,
      referredBenefitValue: input.referredBenefitValue,
      referrerBenefitType: input.referrerBenefitType,
      referrerBenefitValue: input.referrerBenefitValue,
      reversalPolicy: input.reversalPolicy,
      status: input.status
    },
    actorUserId
  );
}

export async function deleteReferralRule(ruleId: string) {
  const existing = await ruleRepository.findById(ruleId);

  if (!existing) {
    throw new Error("Referral rule not found.");
  }

  return ruleRepository.deleteRule(ruleId);
}

export async function updateReferralRule(
  ruleId: string,
  input: ReferralRuleUpdateInput,
  actorUserId: string
) {
  const existing = await ruleRepository.findById(ruleId);

  if (!existing) {
    throw new Error("Referral rule not found.");
  }

  return ruleRepository.upsertRule(
    {
      description: input.description ?? existing.description ?? undefined,
      effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : existing.effectiveFrom,
      effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : existing.effectiveTo,
      eligibleOfferScope: input.eligibleOfferScope ?? existing.eligibleOfferScope,
      id: existing.id,
      name: input.name ?? existing.name,
      referredBenefitType: input.referredBenefitType ?? existing.referredBenefitType,
      referredBenefitValue: input.referredBenefitValue ?? existing.referredBenefitValue,
      referrerBenefitType: input.referrerBenefitType ?? existing.referrerBenefitType,
      referrerBenefitValue: input.referrerBenefitValue ?? existing.referrerBenefitValue,
      reversalPolicy: input.reversalPolicy ?? existing.reversalPolicy,
      status: input.status ?? existing.status
    },
    actorUserId
  );
}
