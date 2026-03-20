import { db } from "@/lib/db";

export async function listTransactions(userId: string) {
  const transactions = await db.paymentTransaction.findMany({
    where: { userId },
    include: { offer: true },
    orderBy: [{ createdAt: "desc" }]
  });

  return transactions.map((item) => ({
    amount: Number(item.amount),
    confirmedAt: item.confirmedAt?.toISOString() ?? null,
    currency: item.currency,
    id: item.id,
    offerName: item.offer.name,
    paymentMethodType: item.paymentMethodType,
    providerReference: item.providerReference,
    receiptUrl: item.receiptUrl,
    status: item.status
  }));
}

export async function createPendingTransaction(input: {
  amount: number;
  couponId?: string;
  currency: string;
  offerId: string;
  paymentMethodType: string;
  providerName: string;
  providerReference: string;
  userId: string;
}) {
  return db.paymentTransaction.create({
    data: {
      amount: input.amount.toString(),
      couponId: input.couponId,
      currency: input.currency,
      offerId: input.offerId,
      paymentMethodType: input.paymentMethodType,
      providerName: input.providerName,
      providerReference: input.providerReference,
      status: "pending_confirmation",
      userId: input.userId
    },
    include: {
      offer: true
    }
  });
}

export async function findTransactionByReference(providerReference: string) {
  return db.paymentTransaction.findUnique({
    where: { providerReference },
    include: {
      offer: {
        include: {
          entitlementRules: true
        }
      },
      user: true
    }
  });
}

export async function updateTransactionStatus(
  providerReference: string,
  input: {
    receiptUrl?: string | null;
    status: "confirmed" | "failed" | "cancelled" | "refunded";
  }
) {
  return db.paymentTransaction.update({
    where: { providerReference },
    data: {
      confirmedAt: input.status === "confirmed" ? new Date() : null,
      receiptUrl: input.receiptUrl,
      status: input.status
    },
    include: {
      offer: true
    }
  });
}
