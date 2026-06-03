import { PaymentStatus } from "@prisma/client";

import { db } from "@/lib/db";
import { findTransactionByReference } from "@/lib/billing/transaction-service";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { logReferralLifecycle } from "@/lib/referrals/audit-service";
import { referralRepository } from "@/lib/referrals/referral-repository";
import { buildRewardSnapshot } from "@/lib/referrals/reward-service";
import { ruleRepository } from "@/lib/referrals/rule-repository";

function isFinalQualifiedPayment(status: PaymentStatus | string) {
  return status === "confirmed";
}

export async function qualifyReferralFromTransaction(transaction: NonNullable<Awaited<ReturnType<typeof findTransactionByReference>>>) {
  if (!isFinalQualifiedPayment(transaction.status)) {
    return null;
  }

  const attribution = await referralRepository.getAttributionForReferredUser(transaction.userId);

  if (!attribution || attribution.status !== "pending_qualification") {
    return null;
  }

  const previousConfirmedCount = await db.paymentTransaction.count({
    where: {
      id: {
        not: transaction.id
      },
      status: "confirmed",
      userId: transaction.userId
    }
  });

  if (previousConfirmedCount > 0) {
    throw new ConflictError("Referral qualification only applies to the first confirmed purchase.");
  }

  const activeRule = await ruleRepository.findActiveRuleForOffer({
    offerSlug: transaction.offer.slug,
    offerType: transaction.offer.offerType
  });

  const snapshot = buildRewardSnapshot({
    referredBenefitType: activeRule?.referredBenefitType ?? "welcome_bonus",
    referredBenefitValue: activeRule?.referredBenefitValue ?? "Avantage de bienvenue",
    referrerBenefitType: activeRule?.referrerBenefitType ?? "growth_credit",
    referrerBenefitValue: activeRule?.referrerBenefitValue ?? "Crédit de parrainage",
    ruleId: activeRule?.id ?? null,
    ruleName: activeRule?.name ?? "Règle par défaut"
  });

  const qualified = await referralRepository.qualifyAttribution({
    appliedRuleId: activeRule?.id ?? null,
    attributionId: attribution.id,
    paymentTransactionId: transaction.id,
    rewardOutcomes: [
      {
        appliedRuleSnapshot: snapshot.referrerReward.appliedRuleSnapshot,
        beneficiaryRole: "referrer",
        beneficiaryUserId: attribution.referrerUserId,
        rewardType: snapshot.referrerReward.rewardType,
        rewardValue: snapshot.referrerReward.rewardValue,
        statusReason: snapshot.referrerReward.statusReason
      },
      {
        appliedRuleSnapshot: snapshot.referredReward.appliedRuleSnapshot,
        beneficiaryRole: "referred_member",
        beneficiaryUserId: attribution.referredUserId,
        rewardType: snapshot.referredReward.rewardType,
        rewardValue: snapshot.referredReward.rewardValue,
        statusReason: snapshot.referredReward.statusReason
      }
    ]
  });

  logReferralLifecycle("qualified", {
    attributionId: qualified.id,
    paymentTransactionId: transaction.id,
    providerReference: transaction.providerReference
  });

  return qualified;
}

export async function qualifyReferralFromProviderReference(providerReference: string) {
  const transaction = await findTransactionByReference(providerReference);

  if (!transaction) {
    throw new NotFoundError("Transaction not found for referral qualification.");
  }

  return qualifyReferralFromTransaction(transaction);
}

export async function revokeReferralQualificationFromProviderReference(providerReference: string) {
  const transaction = await findTransactionByReference(providerReference);

  if (!transaction) {
    throw new NotFoundError("Transaction not found for referral reversal.");
  }

  const attribution = await referralRepository.findAttributionByPaymentTransactionId(transaction.id);

  if (!attribution) {
    return null;
  }

  const updatedAttribution = await referralRepository.updateAttributionStatus({
    attributionId: attribution.id,
    cancellationReason: "Qualification annulée après remboursement ou reversal du paiement.",
    status: "revoked"
  });

  const updatedRewards = await referralRepository.updateRewardStatusesForAttribution({
    attributionId: attribution.id,
    reason: "Révoqué après remboursement ou reversal du paiement qualifiant.",
    status: "revoked"
  });

  logReferralLifecycle("revoked", {
    attributionId: attribution.id,
    paymentTransactionId: transaction.id,
    providerReference
  });

  return {
    ...updatedAttribution,
    rewardOutcomes: updatedRewards
  };
}
