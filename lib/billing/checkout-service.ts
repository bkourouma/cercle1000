import { createPendingTransaction } from "@/lib/billing/transaction-service";
import { applyCouponDiscount, validateCoupon } from "@/lib/billing/coupon-service";
import { createProviderCheckout } from "@/lib/billing/provider";
import { getOfferById } from "@/lib/billing/offer-service";
import { BadRequestError, NotFoundError } from "@/lib/errors";
import { getReferralForUser } from "@/lib/referrals/attribution-service";
import { checkoutSchema } from "@/lib/validation/commerce";

export async function createCheckoutSession(userId: string, input: unknown) {
  const payload = checkoutSchema.parse(input);
  const [offer, referral] = await Promise.all([getOfferById(payload.offerId), getReferralForUser(userId)]);

  if (!offer || offer.status !== "published") {
    throw new NotFoundError("Offer not found.");
  }

  const coupon = await validateCoupon(payload.couponCode);
  const amount = applyCouponDiscount(Number(offer.priceAmount), coupon);

  if (offer.offerType !== "free" && amount <= 0) {
    throw new BadRequestError("Paid offers must keep a non-negative payable amount.");
  }

  const providerCheckout = createProviderCheckout({
    amount,
    currency: offer.priceCurrency,
    offerId: offer.id,
    paymentMethodType: payload.paymentMethodType,
    userId
  });

  const transaction = await createPendingTransaction({
    amount,
    couponId: coupon?.id,
    currency: offer.priceCurrency,
    offerId: offer.id,
    paymentMethodType: payload.paymentMethodType,
    providerName: providerCheckout.providerName,
    providerReference: providerCheckout.providerReference,
    userId
  });

  return {
    amount,
    couponCode: coupon?.code ?? null,
    currency: offer.priceCurrency,
    offerName: offer.name,
    paymentMethodType: payload.paymentMethodType,
    providerName: providerCheckout.providerName,
    providerReference: providerCheckout.providerReference,
    redirectUrl: providerCheckout.redirectUrl,
    sandboxWebhookPayload: {
      paymentMethodType: payload.paymentMethodType,
      providerReference: providerCheckout.providerReference,
      status: "confirmed"
    },
    referralQualificationEligible: referral?.status === "pending_qualification",
    status: transaction.status,
    transactionId: transaction.id
  };
}
