import type { ProviderEvent } from "@/lib/billing/provider";
import { verifyProviderEvent } from "@/lib/billing/provider";
import { buildReceipt } from "@/lib/billing/receipt-service";
import { activateEntitlementsForPayment } from "@/lib/billing/entitlement-service";
import {
  findTransactionByReference,
  updateTransactionStatus
} from "@/lib/billing/transaction-service";
import { NotFoundError } from "@/lib/errors";
import { sendPaymentStatusNotification } from "@/lib/notifications/service";

export async function processProviderWebhook(event: ProviderEvent) {
  if (!verifyProviderEvent(event)) {
    return { accepted: false, duplicate: false };
  }

  const transaction = await findTransactionByReference(event.providerReference);

  if (!transaction) {
    throw new NotFoundError("Unknown provider reference.");
  }

  if (transaction.status === "confirmed") {
    return {
      accepted: true,
      duplicate: true,
      providerReference: event.providerReference
    };
  }

  const receipt = event.status === "confirmed" ? await buildReceipt(event.providerReference) : null;
  const updated = await updateTransactionStatus(event.providerReference, {
    receiptUrl: receipt?.receiptUrl ?? null,
    status: event.status
  });
  const entitlements =
    event.status === "confirmed" ? await activateEntitlementsForPayment(event.providerReference) : [];

  await sendPaymentStatusNotification({
    amount: Number(updated.amount ?? transaction.amount),
    currency: updated.currency ?? transaction.currency,
    offerName: updated.offer?.name ?? transaction.offer.name,
    receiptUrl: receipt?.receiptUrl ?? null,
    status: event.status,
    userId: transaction.userId
  });

  return {
    accepted: true,
    duplicate: false,
    entitlements,
    providerReference: event.providerReference,
    receipt,
    status: updated.status
  };
}
