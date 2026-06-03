import { getEnv } from "@/lib/env";
import { ensureReferralProfile } from "@/lib/referrals/referral-profile-service";

export async function getReferralShareContext(userId: string) {
  const profile = await ensureReferralProfile(userId);
  const env = getEnv();

  return {
    programMessage:
      "Invitez un nouveau membre, qualifiez son premier achat et suivez vos récompenses depuis votre espace membre.",
    queryParam: env.REFERRAL_QUERY_PARAM,
    referralCode: profile.referralCode,
    shareLink: profile.shareLink
  };
}
