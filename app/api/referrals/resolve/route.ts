import { jsonResponse, parseJson, withRouteHandler } from "@/lib/api";
import { resolveReferralCode } from "@/lib/referrals/referral-profile-service";
import { referralResolveSchema } from "@/lib/validation/referrals";

export async function POST(request: Request) {
  return withRouteHandler(async () => {
    const payload = await parseJson(request, referralResolveSchema);
    const resolved = await resolveReferralCode(payload.referralCode);

    return jsonResponse(
      {
        isValid: Boolean(resolved),
        programMessage: resolved
          ? "Code valide. Le parrainage sera attache a l'inscription puis qualifie au premier achat eligible."
          : "Code indisponible ou inactif.",
        referralCode: resolved?.referralCode ?? payload.referralCode.trim().toUpperCase(),
        referrerDisplayName: resolved?.referrerDisplayName ?? null
      },
      { status: resolved ? 200 : 404 }
    );
  });
}
