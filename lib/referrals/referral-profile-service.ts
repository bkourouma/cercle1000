import { referralRepository } from "@/lib/referrals/referral-repository";

export async function ensureReferralProfile(userId: string) {
  return referralRepository.ensureProfileForUser(userId);
}

export async function resolveReferralCode(referralCode: string) {
  const profile = await referralRepository.findProfileByCode(referralCode);

  if (!profile || profile.eligibilityStatus !== "active" || profile.user.status !== "active") {
    return null;
  }

  return {
    referralCode: profile.referralCode,
    referrerDisplayName:
      `${profile.user.profile?.firstName ?? ""} ${profile.user.profile?.lastName ?? ""}`.trim() ||
      profile.user.email,
    shareLink: profile.shareLink
  };
}
