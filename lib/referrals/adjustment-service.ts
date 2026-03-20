import { NotFoundError } from "@/lib/errors";
import { recordReferralAdjustment } from "@/lib/referrals/audit-service";
import { referralRepository } from "@/lib/referrals/referral-repository";

function mapActionToStatus(actionType: "approve" | "cancel" | "grant" | "restore" | "revoke") {
  switch (actionType) {
    case "approve":
    case "restore":
      return "qualified";
    case "cancel":
      return "cancelled";
    case "revoke":
      return "revoked";
    case "grant":
      return "granted";
    default:
      return "pending";
  }
}

export async function applyReferralAdjustment(input: {
  actionType: "approve" | "cancel" | "grant" | "restore" | "revoke";
  actorUserId: string;
  reason: string;
  referralId: string;
  targetRewardId?: string;
  targetType: "referral" | "reward";
}) {
  if (input.targetType === "reward") {
    if (!input.targetRewardId) {
      throw new NotFoundError("Reward outcome not provided.");
    }

    const reward = await referralRepository.findRewardOutcomeById(input.targetRewardId);

    if (!reward) {
      throw new NotFoundError("Reward outcome not found.");
    }

    const nextRewardStatus =
      input.actionType === "grant"
        ? "granted"
        : input.actionType === "restore"
          ? "pending"
          : input.actionType === "cancel"
            ? "cancelled"
            : "revoked";

    const updated = await referralRepository.updateRewardStatus({
      reason: input.reason,
      rewardOutcomeId: reward.id,
      status: nextRewardStatus
    });

    await recordReferralAdjustment({
      actionType: input.actionType,
      actedByUserId: input.actorUserId,
      newStatus: updated.status,
      previousStatus: reward.status,
      reason: input.reason,
      referralAttributionId: updated.referralAttributionId,
      rewardOutcomeId: updated.id,
      targetType: "reward"
    });

    return updated;
  }

  const attribution = await referralRepository.listAdminAttributions({}).then((items) =>
    items.find((item) => item.id === input.referralId)
  );

  if (!attribution) {
    throw new NotFoundError("Referral attribution not found.");
  }

  const nextStatus =
    input.actionType === "approve" || input.actionType === "restore"
      ? "qualified"
      : input.actionType === "cancel"
        ? "cancelled"
        : "revoked";

  const updated = await referralRepository.updateAttributionStatus({
    attributionId: attribution.id,
    cancellationReason: input.reason,
    status: nextStatus
  });

  await recordReferralAdjustment({
    actionType: input.actionType,
    actedByUserId: input.actorUserId,
    newStatus: updated.status,
    previousStatus: attribution.status,
    reason: input.reason,
    referralAttributionId: updated.id,
    targetType: "referral"
  });

  return updated;
}
