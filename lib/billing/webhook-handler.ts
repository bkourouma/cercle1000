import type { ProviderEvent } from "@/lib/billing/provider";
import { verifyProviderEvent } from "@/lib/billing/provider";
import { buildReceipt } from "@/lib/billing/receipt-service";
import { activateEntitlementsForPayment } from "@/lib/billing/entitlement-service";
import { logReferralLifecycle } from "@/lib/referrals/audit-service";
import {
  qualifyReferralFromTransaction,
  revokeReferralQualificationFromProviderReference
} from "@/lib/referrals/qualification-service";
import {
  findTransactionByReference,
  updateTransactionStatus
} from "@/lib/billing/transaction-service";
import { NotFoundError } from "@/lib/errors";
import {
  sendPaymentStatusNotification,
  sendReferralMilestoneNotification
} from "@/lib/notifications/service";

export async function processProviderWebhook(event: ProviderEvent) {
  if (!verifyProviderEvent(event)) {
    return { accepted: false, duplicate: false };
  }

  const transaction = await findTransactionByReference(event.providerReference);

  if (!transaction) {
    throw new NotFoundError("Unknown provider reference.");
  }

  if (transaction.status === "confirmed") {
    const qualifiedReferral = await qualifyReferralFromTransaction(transaction);

    return {
      accepted: true,
      duplicate: true,
      providerReference: event.providerReference,
      qualifiedReferralId: qualifiedReferral?.id ?? null
    };
  }

  const receipt = event.status === "confirmed" ? await buildReceipt(event.providerReference) : null;
  const updated = await updateTransactionStatus(event.providerReference, {
    receiptUrl: receipt?.receiptUrl ?? null,
    status: event.status
  });
  const entitlements =
    event.status === "confirmed" ? await activateEntitlementsForPayment(event.providerReference) : [];
  const updatedTransaction =
    event.status === "confirmed" ? await findTransactionByReference(event.providerReference) : null;
  const qualifiedReferral =
    updatedTransaction && event.status === "confirmed"
      ? await qualifyReferralFromTransaction(updatedTransaction)
      : null;
  const revokedReferral =
    event.status === "refunded"
      ? await revokeReferralQualificationFromProviderReference(event.providerReference)
      : null;

  await sendPaymentStatusNotification({
    amount: Number(updated.amount ?? transaction.amount),
    currency: updated.currency ?? transaction.currency,
    offerName: updated.offer?.name ?? transaction.offer.name,
    receiptUrl: receipt?.receiptUrl ?? null,
    status: event.status,
    userId: transaction.userId
  });

  if (qualifiedReferral) {
    await Promise.all([
      sendReferralMilestoneNotification({
        milestone: "qualified",
        rewardLabel: qualifiedReferral.rewardOutcomes
          .map((reward) => `${reward.rewardType}: ${reward.rewardValue}`)
          .join(" | "),
        userId: qualifiedReferral.referrerUserId
      }),
      sendReferralMilestoneNotification({
        milestone: "qualified",
        rewardLabel: qualifiedReferral.rewardOutcomes
          .filter((reward) => reward.beneficiaryUserId === qualifiedReferral.referredUserId)
          .map((reward) => `${reward.rewardType}: ${reward.rewardValue}`)
          .join(" | "),
        userId: qualifiedReferral.referredUserId
      })
    ]);

    logReferralLifecycle("payment-qualified-referral", {
      providerReference: event.providerReference,
      referralAttributionId: qualifiedReferral.id
    });
  }

  if (revokedReferral) {
    await Promise.all([
      sendReferralMilestoneNotification({
        milestone: "revoked",
        userId: revokedReferral.referrerUserId
      }),
      sendReferralMilestoneNotification({
        milestone: "revoked",
        userId: revokedReferral.referredUserId
      })
    ]);

    logReferralLifecycle("payment-revoked-referral", {
      providerReference: event.providerReference,
      referralAttributionId: revokedReferral.id
    });
  }

  return {
    accepted: true,
    duplicate: false,
    entitlements,
    providerReference: event.providerReference,
    qualifiedReferralId: qualifiedReferral?.id ?? null,
    revokedReferralId: revokedReferral?.id ?? null,
    receipt,
    status: updated.status
  };
}
