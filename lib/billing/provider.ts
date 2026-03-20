import { randomUUID } from "crypto";

import { getEnv } from "@/lib/env";

export type CheckoutRequest = {
  amount: number;
  currency: string;
  offerId: string;
  paymentMethodType: "card" | "mobile_money";
  userId: string;
};

export type ProviderEvent = {
  paymentMethodType?: "card" | "mobile_money";
  providerReference: string;
  signature?: string;
  status: "confirmed" | "failed" | "cancelled" | "refunded";
};

export function createProviderCheckout(request: CheckoutRequest) {
  const providerReference = randomUUID();

  return {
    amount: request.amount,
    checkoutId: randomUUID(),
    checkoutUrl: `${getEnv().APP_BASE_URL}/billing/history?providerReference=${providerReference}`,
    currency: request.currency,
    paymentMethodType: request.paymentMethodType,
    providerName: getEnv().PAYMENT_PROVIDER_NAME,
    providerReference,
    redirectUrl: `${getEnv().APP_BASE_URL}/billing/history?providerReference=${providerReference}`
  };
}

export function verifyProviderEvent(event: ProviderEvent) {
  const { PAYMENT_PROVIDER_WEBHOOK_SECRET } = getEnv();
  const signatureValid = !event.signature || event.signature === PAYMENT_PROVIDER_WEBHOOK_SECRET;

  return (
    signatureValid &&
    Boolean(event.providerReference) &&
    ["confirmed", "failed", "cancelled", "refunded"].includes(event.status)
  );
}
