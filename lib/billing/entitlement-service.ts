import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";

export async function listActiveEntitlements(userId: string) {
  return db.entitlement.findMany({
    where: {
      userId,
      status: "active",
      OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }]
    },
    orderBy: [{ grantedAt: "desc" }]
  });
}

export async function hasActivePremiumEntitlement(userId: string) {
  const [user, count] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { primaryRole: true }
    }),
    db.entitlement.count({
      where: {
        userId,
        status: "active",
        resourceScope: "membership",
        OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }]
      }
    })
  ]);

  return user?.primaryRole === "admin" || user?.primaryRole === "member_premium" || count > 0;
}

export async function activateEntitlementsForPayment(providerReference: string) {
  const transaction = await db.paymentTransaction.findUnique({
    where: { providerReference },
    include: {
      offer: {
        include: {
          entitlementRules: true
        }
      }
    }
  });

  if (!transaction) {
    throw new NotFoundError("Transaction not found.");
  }

  const rules = transaction.offer.entitlementRules.length
    ? transaction.offer.entitlementRules
    : [
        {
          accessLevel: "premium",
          durationPolicy: "subscription_active",
          id: "default",
          offerId: transaction.offerId,
          resourceId: "premium",
          resourceScope: "membership"
        }
      ];

  const activations = [];

  for (const rule of rules) {
    const entitlement = await db.entitlement.upsert({
      where: {
        id: `${transaction.userId}-${transaction.offerId}-${rule.resourceScope}-${rule.resourceId}`
      },
      update: {
        endsAt: rule.durationPolicy === "subscription_active" ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        grantedAt: new Date(),
        startsAt: new Date(),
        status: "active"
      },
      create: {
        id: `${transaction.userId}-${transaction.offerId}-${rule.resourceScope}-${rule.resourceId}`,
        userId: transaction.userId,
        sourceType: "payment",
        sourceReferenceId: transaction.id,
        resourceScope: rule.resourceScope,
        resourceId: rule.resourceId,
        status: "active",
        startsAt: new Date(),
        endsAt:
          rule.durationPolicy === "subscription_active"
            ? null
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });

    activations.push(entitlement);
  }

  if (transaction.offer.offerType.includes("subscription") || activations.length) {
    await db.user.update({
      where: { id: transaction.userId },
      data: {
        primaryRole: "member_premium"
      }
    });
  }

  return activations;
}
