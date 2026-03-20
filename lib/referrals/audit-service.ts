import { logInfo } from "@/lib/logging";
import { referralRepository } from "@/lib/referrals/referral-repository";

export async function recordReferralAdjustment(input: Parameters<typeof referralRepository.createAdjustmentEvent>[0]) {
  const event = await referralRepository.createAdjustmentEvent(input);
  logInfo("Referral adjustment recorded", {
    actionType: input.actionType,
    actedByUserId: input.actedByUserId,
    referralAttributionId: input.referralAttributionId,
    rewardOutcomeId: input.rewardOutcomeId,
    targetType: input.targetType
  });
  return event;
}

export async function listReferralAuditTrail(referralAttributionId: string) {
  const [attribution, adjustments] = await Promise.all([
    referralRepository.findAttributionById(referralAttributionId),
    referralRepository.listAdjustmentEvents(referralAttributionId)
  ]);

  return {
    attribution,
    adjustments
  };
}

export function logReferralLifecycle(eventType: string, context: Record<string, unknown>) {
  logInfo(`Referral lifecycle: ${eventType}`, context);
}
