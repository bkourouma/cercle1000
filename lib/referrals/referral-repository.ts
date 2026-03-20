import { randomInt } from "crypto";

import type { Prisma, ReferralAttributionStatus, ReferralRewardStatus } from "@prisma/client";

import { withDbTransaction, db } from "@/lib/db";
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";
import { getEnv } from "@/lib/env";
import { REFERRAL_CODE_ALPHABET } from "@/lib/referrals/constants";

const referralProfileInclude = {
  user: {
    include: {
      profile: true
    }
  }
} satisfies Prisma.ReferralProfileInclude;

const referralAttributionInclude = {
  appliedRule: true,
  qualifyingPayment: {
    include: {
      offer: true
    }
  },
  referred: {
    include: {
      profile: true
    }
  },
  referrer: {
    include: {
      profile: true
    }
  },
  referrerProfile: true,
  rewardOutcomes: {
    orderBy: [{ createdAt: "asc" }]
  }
} satisfies Prisma.ReferralAttributionInclude;

const rewardOutcomeInclude = {
  beneficiary: {
    include: {
      profile: true
    }
  },
  referralAttribution: {
    include: {
      referrer: {
        include: {
          profile: true
        }
      },
      referred: {
        include: {
          profile: true
        }
      }
    }
  }
} satisfies Prisma.ReferralRewardOutcomeInclude;

export type ReferralProfileRecord = Prisma.ReferralProfileGetPayload<{
  include: typeof referralProfileInclude;
}>;

export type ReferralAttributionRecord = Prisma.ReferralAttributionGetPayload<{
  include: typeof referralAttributionInclude;
}>;

export type ReferralRewardOutcomeRecord = Prisma.ReferralRewardOutcomeGetPayload<{
  include: typeof rewardOutcomeInclude;
}>;

function buildReferralLink(referralCode: string) {
  const env = getEnv();
  const separator = env.REFERRAL_SHARE_PATH.includes("?") ? "&" : "?";
  return `${env.APP_BASE_URL}${env.REFERRAL_SHARE_PATH}${separator}${env.REFERRAL_QUERY_PARAM}=${encodeURIComponent(referralCode)}`;
}

function generateReferralCode() {
  const { REFERRAL_CODE_LENGTH } = getEnv();
  return Array.from({ length: REFERRAL_CODE_LENGTH }, () =>
    REFERRAL_CODE_ALPHABET[randomInt(0, REFERRAL_CODE_ALPHABET.length)]
  ).join("");
}

async function getUniqueReferralCode() {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const referralCode = generateReferralCode();
    const existing = await db.referralProfile.findUnique({
      where: { referralCode }
    });

    if (!existing) {
      return referralCode;
    }
  }

  throw new ConflictError("Unable to generate a unique referral code.");
}

export const referralRepository = {
  async findProfileByUserId(userId: string) {
    if (!("referralProfile" in db) || !db.referralProfile) {
      return null;
    }

    return db.referralProfile.findUnique({
      where: { userId },
      include: referralProfileInclude
    });
  },

  async findProfileByCode(referralCode: string) {
    if (!("referralProfile" in db) || !db.referralProfile) {
      return null;
    }

    return db.referralProfile.findUnique({
      where: { referralCode: referralCode.trim().toUpperCase() },
      include: referralProfileInclude
    });
  },

  async ensureProfileForUser(userId: string) {
    const existing = await this.findProfileByUserId(userId);

    if (existing) {
      const nextShareLink = buildReferralLink(existing.referralCode);

      if (existing.shareLink !== nextShareLink) {
        return db.referralProfile.update({
          where: { id: existing.id },
          data: { shareLink: nextShareLink },
          include: referralProfileInclude
        });
      }

      return existing;
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    if (user.status !== "active") {
      throw new ForbiddenError("Only active members can receive a referral profile.");
    }

    const referralCode = await getUniqueReferralCode();

    return db.referralProfile.create({
      data: {
        referralCode,
        shareLink: buildReferralLink(referralCode),
        userId
      },
      include: referralProfileInclude
    });
  },

  async createAttribution(input: {
    captureContext?: string;
    capturedFrom: string;
    referralCode: string;
    referredUserId: string;
  }) {
    const profile = await this.findProfileByCode(input.referralCode);

    if (!profile || profile.eligibilityStatus !== "active" || profile.user.status !== "active") {
      throw new NotFoundError("Referral code not found or inactive.");
    }

    if (profile.userId === input.referredUserId) {
      throw new ConflictError("You cannot use your own referral code.");
    }

    const existing = await db.referralAttribution.findUnique({
      where: { referredUserId: input.referredUserId },
      include: referralAttributionInclude
    });

    if (existing) {
      if (existing.referrerUserId === profile.userId) {
        return existing;
      }

      throw new ConflictError("This member already has a referral attached.");
    }

    return db.referralAttribution.create({
      data: {
        captureContext: input.captureContext,
        capturedFrom: input.capturedFrom,
        referredUserId: input.referredUserId,
        referrerProfileId: profile.id,
        referrerUserId: profile.userId,
        registeredAt: new Date(),
        status: "pending_qualification"
      },
      include: referralAttributionInclude
    });
  },

  async getAttributionForReferredUser(referredUserId: string) {
    if (!("referralAttribution" in db) || !db.referralAttribution) {
      return null;
    }

    return db.referralAttribution.findUnique({
      where: { referredUserId },
      include: referralAttributionInclude
    });
  },

  async findAttributionById(attributionId: string) {
    if (!("referralAttribution" in db) || !db.referralAttribution) {
      return null;
    }

    return db.referralAttribution.findUnique({
      where: { id: attributionId },
      include: referralAttributionInclude
    });
  },

  async findAttributionByPaymentTransactionId(paymentTransactionId: string) {
    if (!("referralAttribution" in db) || !db.referralAttribution) {
      return null;
    }

    return db.referralAttribution.findFirst({
      where: { qualifyingPaymentId: paymentTransactionId },
      include: referralAttributionInclude
    });
  },

  async listAttributionsForReferrer(referrerUserId: string) {
    if (!("referralAttribution" in db) || !db.referralAttribution) {
      return [];
    }

    return db.referralAttribution.findMany({
      where: { referrerUserId },
      include: referralAttributionInclude,
      orderBy: [{ createdAt: "desc" }]
    });
  },

  async listRewardsForUser(userId: string) {
    if (!("referralRewardOutcome" in db) || !db.referralRewardOutcome) {
      return [];
    }

    return db.referralRewardOutcome.findMany({
      where: { beneficiaryUserId: userId },
      include: rewardOutcomeInclude,
      orderBy: [{ createdAt: "desc" }]
    });
  },

  async findRewardOutcomeById(rewardOutcomeId: string) {
    if (!("referralRewardOutcome" in db) || !db.referralRewardOutcome) {
      return null;
    }

    return db.referralRewardOutcome.findUnique({
      where: { id: rewardOutcomeId },
      include: rewardOutcomeInclude
    });
  },

  async qualifyAttribution(input: {
    appliedRuleId?: string | null;
    attributionId: string;
    paymentTransactionId: string;
    rewardOutcomes: Array<{
      beneficiaryRole: "referrer" | "referred_member";
      beneficiaryUserId: string;
      rewardType: string;
      rewardValue: string;
      statusReason: string;
      appliedRuleSnapshot: string;
    }>;
  }) {
    return withDbTransaction(async (tx) => {
      const current = await tx.referralAttribution.findUnique({
        where: { id: input.attributionId },
        include: referralAttributionInclude
      });

      if (!current) {
        throw new NotFoundError("Referral attribution not found.");
      }

      if (current.status === "qualified" && current.qualifyingPaymentId === input.paymentTransactionId) {
        return current;
      }

      const qualified = await tx.referralAttribution.update({
        where: { id: input.attributionId },
        data: {
          appliedRuleId: input.appliedRuleId ?? null,
          qualifiedAt: new Date(),
          qualifyingPaymentId: input.paymentTransactionId,
          status: "qualified"
        },
        include: referralAttributionInclude
      });

      for (const reward of input.rewardOutcomes) {
        await tx.referralRewardOutcome.upsert({
          where: {
            referralAttributionId_beneficiaryRole: {
              beneficiaryRole: reward.beneficiaryRole,
              referralAttributionId: input.attributionId
            }
          },
          update: {
            appliedRuleSnapshot: reward.appliedRuleSnapshot,
            grantedAt: new Date(),
            rewardType: reward.rewardType,
            rewardValue: reward.rewardValue,
            status: "granted",
            statusReason: reward.statusReason
          },
          create: {
            appliedRuleSnapshot: reward.appliedRuleSnapshot,
            beneficiaryRole: reward.beneficiaryRole,
            beneficiaryUserId: reward.beneficiaryUserId,
            grantedAt: new Date(),
            referralAttributionId: input.attributionId,
            rewardType: reward.rewardType,
            rewardValue: reward.rewardValue,
            status: "granted",
            statusReason: reward.statusReason
          }
        });
      }

      return tx.referralAttribution.findUniqueOrThrow({
        where: { id: input.attributionId },
        include: referralAttributionInclude
      });
    });
  },

  async updateAttributionStatus(input: {
    attributionId: string;
    cancellationReason?: string | null;
    status: ReferralAttributionStatus;
  }) {
    return db.referralAttribution.update({
      where: { id: input.attributionId },
      data: {
        cancellationReason: input.cancellationReason ?? null,
        status: input.status
      },
      include: referralAttributionInclude
    });
  },

  async updateRewardStatus(input: {
    rewardOutcomeId: string;
    reason: string;
    status: ReferralRewardStatus;
  }) {
    return db.referralRewardOutcome.update({
      where: { id: input.rewardOutcomeId },
      data: {
        grantedAt: input.status === "granted" ? new Date() : undefined,
        reversedAt: input.status === "revoked" ? new Date() : undefined,
        status: input.status,
        statusReason: input.reason,
        usedAt: input.status === "used" ? new Date() : undefined
      },
      include: rewardOutcomeInclude
    });
  },

  async updateRewardStatusesForAttribution(input: {
    attributionId: string;
    reason: string;
    status: ReferralRewardStatus;
  }) {
    await db.referralRewardOutcome.updateMany({
      where: { referralAttributionId: input.attributionId },
      data: {
        reversedAt: input.status === "revoked" ? new Date() : null,
        status: input.status,
        statusReason: input.reason,
        usedAt: input.status === "used" ? new Date() : null
      }
    });

    return db.referralRewardOutcome.findMany({
      where: { referralAttributionId: input.attributionId },
      include: rewardOutcomeInclude,
      orderBy: [{ createdAt: "asc" }]
    });
  },

  async createAdjustmentEvent(input: {
    actionType: string;
    actedByUserId: string;
    newStatus?: string | null;
    previousStatus?: string | null;
    reason: string;
    referralAttributionId?: string;
    rewardOutcomeId?: string;
    targetType: "referral" | "reward";
  }) {
    if (!("referralAdjustmentEvent" in db) || !db.referralAdjustmentEvent) {
      return null;
    }

    return db.referralAdjustmentEvent.create({
      data: {
        actionType: input.actionType,
        actedByUserId: input.actedByUserId,
        newStatus: input.newStatus ?? null,
        previousStatus: input.previousStatus ?? null,
        reason: input.reason,
        referralAttributionId: input.referralAttributionId,
        rewardOutcomeId: input.rewardOutcomeId,
        targetType: input.targetType
      }
    });
  },

  async listAdjustmentEvents(referralAttributionId: string) {
    if (!("referralAdjustmentEvent" in db) || !db.referralAdjustmentEvent) {
      return [];
    }

    return db.referralAdjustmentEvent.findMany({
      where: { referralAttributionId },
      include: {
        actedByUser: {
          include: {
            profile: true
          }
        },
        rewardOutcome: true
      },
      orderBy: [{ createdAt: "desc" }]
    });
  },

  async listAdminAttributions(filters: {
    from?: Date;
    referrerId?: string;
    rewardStatus?: ReferralRewardStatus;
    status?: ReferralAttributionStatus;
    to?: Date;
  }) {
    if (!("referralAttribution" in db) || !db.referralAttribution) {
      return [];
    }

    return db.referralAttribution.findMany({
      where: {
        createdAt:
          filters.from || filters.to
            ? {
                gte: filters.from,
                lte: filters.to
              }
            : undefined,
        referrerUserId: filters.referrerId,
        rewardOutcomes: filters.rewardStatus
          ? {
              some: {
                status: filters.rewardStatus
              }
            }
          : undefined,
        status: filters.status
      },
      include: referralAttributionInclude,
      orderBy: [{ createdAt: "desc" }]
    });
  }
};
