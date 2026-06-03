import { db } from "@/lib/db";
import { REFERRAL_DEFAULT_SCOPE } from "@/lib/referrals/constants";

function ruleMatchesOffer(eligibleOfferScope: string, input: { offerSlug: string; offerType: string }) {
  const scopes = eligibleOfferScope
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!scopes.length || scopes.includes(REFERRAL_DEFAULT_SCOPE)) {
    return true;
  }

  return scopes.includes(input.offerSlug) || scopes.includes(input.offerType);
}

export const ruleRepository = {
  async listRules() {
    return db.referralRewardRule.findMany({
      include: {
        createdBy: {
          include: {
            profile: true
          }
        },
        updatedBy: {
          include: {
            profile: true
          }
        }
      },
      orderBy: [{ updatedAt: "desc" }]
    });
  },

  async findById(ruleId: string) {
    return db.referralRewardRule.findUnique({
      where: { id: ruleId }
    });
  },

  async deleteRule(ruleId: string) {
    return db.referralRewardRule.delete({
      where: { id: ruleId }
    });
  },

  async findActiveRuleForOffer(input: { offerSlug: string; offerType: string }) {
    const now = new Date();
    const rules = await db.referralRewardRule.findMany({
      where: {
        status: "active",
        effectiveFrom: {
          lte: now
        },
        OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }]
      },
      orderBy: [{ updatedAt: "desc" }]
    });

    return (
      rules.find((rule) =>
        ruleMatchesOffer(rule.eligibleOfferScope, {
          offerSlug: input.offerSlug,
          offerType: input.offerType
        })
      ) ?? null
    );
  },

  async upsertRule(
    input: {
      description?: string;
      effectiveFrom?: Date;
      effectiveTo?: Date | null;
      eligibleOfferScope: string;
      id?: string;
      name: string;
      referredBenefitType: string;
      referredBenefitValue: string;
      referrerBenefitType: string;
      referrerBenefitValue: string;
      reversalPolicy: string;
      status: "active" | "archived" | "draft";
    },
    actorUserId: string
  ) {
    if (input.status === "active") {
      await db.referralRewardRule.updateMany({
        where: {
          eligibleOfferScope: input.eligibleOfferScope,
          id: input.id ? { not: input.id } : undefined,
          status: "active"
        },
        data: {
          status: "draft",
          updatedByUserId: actorUserId
        }
      });
    }

    if (input.id) {
      return db.referralRewardRule.update({
        where: { id: input.id },
        data: {
          description: input.description,
          effectiveFrom: input.effectiveFrom ?? new Date(),
          effectiveTo: input.effectiveTo ?? null,
          eligibleOfferScope: input.eligibleOfferScope,
          name: input.name,
          referredBenefitType: input.referredBenefitType,
          referredBenefitValue: input.referredBenefitValue,
          referrerBenefitType: input.referrerBenefitType,
          referrerBenefitValue: input.referrerBenefitValue,
          reversalPolicy: input.reversalPolicy,
          status: input.status,
          updatedByUserId: actorUserId
        }
      });
    }

    return db.referralRewardRule.create({
      data: {
        createdByUserId: actorUserId,
        description: input.description,
        effectiveFrom: input.effectiveFrom ?? new Date(),
        effectiveTo: input.effectiveTo ?? null,
        eligibleOfferScope: input.eligibleOfferScope,
        name: input.name,
        referredBenefitType: input.referredBenefitType,
        referredBenefitValue: input.referredBenefitValue,
        referrerBenefitType: input.referrerBenefitType,
        referrerBenefitValue: input.referrerBenefitValue,
        reversalPolicy: input.reversalPolicy,
        status: input.status,
        updatedByUserId: actorUserId
      }
    });
  }
};
