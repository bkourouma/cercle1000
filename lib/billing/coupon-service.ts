import { db } from "@/lib/db";

export async function validateCoupon(code?: string) {
  if (!code) {
    return null;
  }

  const coupon = await db.coupon.findUnique({
    where: { code: code.toUpperCase() }
  });

  if (!coupon || coupon.status !== "published") {
    return null;
  }

  const now = new Date();
  if (coupon.validFrom > now || coupon.validUntil < now) {
    return null;
  }

  return coupon;
}

export function applyCouponDiscount(amount: number, coupon: Awaited<ReturnType<typeof validateCoupon>>) {
  if (!coupon) {
    return amount;
  }

  if (coupon.discountType === "percent") {
    return Math.max(0, Math.round(amount * (1 - Number(coupon.discountValue) / 100)));
  }

  return Math.max(0, amount - Number(coupon.discountValue));
}
