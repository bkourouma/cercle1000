import { ConflictError } from "@/lib/errors";
import { referralRepository } from "@/lib/referrals/referral-repository";

export async function attachReferralToNewUser(input: {
  captureContext?: string;
  capturedFrom: string;
  referralCode?: string | null;
  referredUserId: string;
}) {
  if (!input.referralCode) {
    return null;
  }

  const normalizedCode = input.referralCode.trim().toUpperCase();

  if (!normalizedCode) {
    return null;
  }

  const attribution = await referralRepository.createAttribution({
    captureContext: input.captureContext,
    capturedFrom: input.capturedFrom,
    referralCode: normalizedCode,
    referredUserId: input.referredUserId
  });

  if (!attribution) {
    throw new ConflictError("Unable to attach referral attribution.");
  }

  return attribution;
}

export async function getReferralForUser(userId: string) {
  return referralRepository.getAttributionForReferredUser(userId);
}
