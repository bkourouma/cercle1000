-- CreateEnum
CREATE TYPE "ReferralEligibilityStatus" AS ENUM ('active', 'disabled');

-- CreateEnum
CREATE TYPE "ReferralAttributionStatus" AS ENUM ('pending_qualification', 'qualified', 'cancelled', 'revoked');

-- CreateEnum
CREATE TYPE "ReferralRuleStatus" AS ENUM ('draft', 'active', 'archived');

-- CreateEnum
CREATE TYPE "ReferralRewardStatus" AS ENUM ('pending', 'granted', 'used', 'cancelled', 'revoked');

-- CreateEnum
CREATE TYPE "ReferralBeneficiaryRole" AS ENUM ('referrer', 'referred_member');

-- CreateEnum
CREATE TYPE "ReferralAdjustmentTargetType" AS ENUM ('referral', 'reward');

-- CreateTable
CREATE TABLE "ReferralProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "referralCode" TEXT NOT NULL,
    "eligibilityStatus" "ReferralEligibilityStatus" NOT NULL DEFAULT 'active',
    "shareLink" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "disabledAt" TIMESTAMP(3),

    CONSTRAINT "ReferralProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralRewardRule" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "ReferralRuleStatus" NOT NULL DEFAULT 'draft',
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveTo" TIMESTAMP(3),
    "eligibleOfferScope" TEXT NOT NULL,
    "qualificationTrigger" TEXT NOT NULL DEFAULT 'first_confirmed_payment',
    "referrerBenefitType" TEXT NOT NULL,
    "referrerBenefitValue" TEXT NOT NULL,
    "referredBenefitType" TEXT NOT NULL,
    "referredBenefitValue" TEXT NOT NULL,
    "reversalPolicy" TEXT NOT NULL DEFAULT 'revoke_on_refund',
    "createdByUserId" TEXT,
    "updatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferralRewardRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralAttribution" (
    "id" TEXT NOT NULL,
    "referrerProfileId" TEXT NOT NULL,
    "referrerUserId" TEXT NOT NULL,
    "referredUserId" TEXT NOT NULL,
    "capturedFrom" TEXT NOT NULL,
    "captureContext" TEXT,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "registeredAt" TIMESTAMP(3),
    "qualifiedAt" TIMESTAMP(3),
    "qualifyingPaymentId" TEXT,
    "appliedRuleId" TEXT,
    "status" "ReferralAttributionStatus" NOT NULL DEFAULT 'pending_qualification',
    "cancellationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferralAttribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralRewardOutcome" (
    "id" TEXT NOT NULL,
    "referralAttributionId" TEXT NOT NULL,
    "beneficiaryUserId" TEXT NOT NULL,
    "beneficiaryRole" "ReferralBeneficiaryRole" NOT NULL,
    "rewardType" TEXT NOT NULL,
    "rewardValue" TEXT NOT NULL,
    "status" "ReferralRewardStatus" NOT NULL DEFAULT 'pending',
    "statusReason" TEXT,
    "appliedRuleSnapshot" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3),
    "usedAt" TIMESTAMP(3),
    "reversedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferralRewardOutcome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralAdjustmentEvent" (
    "id" TEXT NOT NULL,
    "referralAttributionId" TEXT,
    "rewardOutcomeId" TEXT,
    "targetType" "ReferralAdjustmentTargetType" NOT NULL,
    "actionType" TEXT NOT NULL,
    "previousStatus" TEXT,
    "newStatus" TEXT,
    "reason" TEXT NOT NULL,
    "actedByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferralAdjustmentEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ReferralProfile_userId_key" ON "ReferralProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralProfile_referralCode_key" ON "ReferralProfile"("referralCode");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralAttribution_referredUserId_key" ON "ReferralAttribution"("referredUserId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralAttribution_qualifyingPaymentId_key" ON "ReferralAttribution"("qualifyingPaymentId");

-- CreateIndex
CREATE INDEX "ReferralAttribution_referrerUserId_status_idx" ON "ReferralAttribution"("referrerUserId", "status");

-- CreateIndex
CREATE INDEX "ReferralAttribution_status_qualifiedAt_idx" ON "ReferralAttribution"("status", "qualifiedAt");

-- CreateIndex
CREATE INDEX "ReferralRewardOutcome_beneficiaryUserId_status_idx" ON "ReferralRewardOutcome"("beneficiaryUserId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralRewardOutcome_referralAttributionId_beneficiaryRole_key" ON "ReferralRewardOutcome"("referralAttributionId", "beneficiaryRole");

-- CreateIndex
CREATE INDEX "ReferralAdjustmentEvent_targetType_createdAt_idx" ON "ReferralAdjustmentEvent"("targetType", "createdAt");

-- AddForeignKey
ALTER TABLE "ReferralProfile" ADD CONSTRAINT "ReferralProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralRewardRule" ADD CONSTRAINT "ReferralRewardRule_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralRewardRule" ADD CONSTRAINT "ReferralRewardRule_updatedByUserId_fkey" FOREIGN KEY ("updatedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAttribution" ADD CONSTRAINT "ReferralAttribution_referrerProfileId_fkey" FOREIGN KEY ("referrerProfileId") REFERENCES "ReferralProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAttribution" ADD CONSTRAINT "ReferralAttribution_referrerUserId_fkey" FOREIGN KEY ("referrerUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAttribution" ADD CONSTRAINT "ReferralAttribution_referredUserId_fkey" FOREIGN KEY ("referredUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAttribution" ADD CONSTRAINT "ReferralAttribution_qualifyingPaymentId_fkey" FOREIGN KEY ("qualifyingPaymentId") REFERENCES "PaymentTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAttribution" ADD CONSTRAINT "ReferralAttribution_appliedRuleId_fkey" FOREIGN KEY ("appliedRuleId") REFERENCES "ReferralRewardRule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralRewardOutcome" ADD CONSTRAINT "ReferralRewardOutcome_referralAttributionId_fkey" FOREIGN KEY ("referralAttributionId") REFERENCES "ReferralAttribution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralRewardOutcome" ADD CONSTRAINT "ReferralRewardOutcome_beneficiaryUserId_fkey" FOREIGN KEY ("beneficiaryUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAdjustmentEvent" ADD CONSTRAINT "ReferralAdjustmentEvent_referralAttributionId_fkey" FOREIGN KEY ("referralAttributionId") REFERENCES "ReferralAttribution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAdjustmentEvent" ADD CONSTRAINT "ReferralAdjustmentEvent_rewardOutcomeId_fkey" FOREIGN KEY ("rewardOutcomeId") REFERENCES "ReferralRewardOutcome"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralAdjustmentEvent" ADD CONSTRAINT "ReferralAdjustmentEvent_actedByUserId_fkey" FOREIGN KEY ("actedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

