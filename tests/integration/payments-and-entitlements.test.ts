import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDb = {
  coupon: {
    findUnique: vi.fn()
  },
  notification: {
    create: vi.fn(),
    findFirst: vi.fn()
  },
  entitlement: {
    count: vi.fn(),
    upsert: vi.fn()
  },
  paymentTransaction: {
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn()
  },
  user: {
    update: vi.fn()
  }
};

vi.mock("@/lib/db", () => ({
  db: mockDb
}));

vi.mock("@/lib/env", () => ({
  getEnv: () => ({
    APP_BASE_URL: "http://localhost:3000",
    OBJECT_STORAGE_BASE_URL: "http://localhost:3000/downloads",
    PAYMENT_PROVIDER_NAME: "mockpay",
    PAYMENT_PROVIDER_WEBHOOK_SECRET: "secret"
  })
}));

vi.mock("@/lib/billing/offer-service", () => ({
  getOfferById: vi.fn(async () => ({
    description: "Premium access",
    entitlementRules: [],
    id: "offer-1",
    name: "Premium",
    offerType: "subscription_monthly",
    priceAmount: 15000,
    priceCurrency: "XOF",
    status: "published"
  }))
}));

describe("payments and entitlements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDb.notification.findFirst.mockResolvedValue(null);
    mockDb.notification.create.mockResolvedValue({
      id: "notification-1"
    });
  });

  it("creates a pending transaction for checkout", async () => {
    const { createCheckoutSession } = await import("@/lib/billing/checkout-service");

    mockDb.coupon.findUnique.mockResolvedValue(null);
    mockDb.paymentTransaction.create.mockResolvedValue({
      id: "txn-1",
      status: "pending_confirmation"
    });

    const result = await createCheckoutSession("user-1", {
      offerId: "offer-1",
      paymentMethodType: "mobile_money"
    });

    expect(result.status).toBe("pending_confirmation");
    expect(result.providerReference).toBeTruthy();
    expect(mockDb.paymentTransaction.create).toHaveBeenCalledOnce();
  });

  it("processes a confirmed webhook idempotently and activates entitlements", async () => {
    const { processProviderWebhook } = await import("@/lib/billing/webhook-handler");

    mockDb.paymentTransaction.findUnique
      .mockResolvedValueOnce({
        id: "txn-1",
        offer: { entitlementRules: [], offerType: "subscription_monthly" },
        offerId: "offer-1",
        status: "pending_confirmation",
        userId: "user-1"
      })
      .mockResolvedValueOnce({
        id: "txn-1",
        offer: { entitlementRules: [], offerType: "subscription_monthly" },
        offerId: "offer-1",
        status: "pending_confirmation",
        userId: "user-1"
      })
      .mockResolvedValueOnce({
        id: "txn-1",
        offer: { entitlementRules: [], offerType: "subscription_monthly" },
        offerId: "offer-1",
        status: "confirmed",
        userId: "user-1"
      });
    mockDb.paymentTransaction.update.mockResolvedValue({
      status: "confirmed"
    });
    mockDb.entitlement.upsert.mockResolvedValue({
      id: "ent-1",
      status: "active"
    });
    mockDb.user.update.mockResolvedValue({});

    const first = await processProviderWebhook({
      providerReference: "provider-1",
      signature: "secret",
      status: "confirmed"
    });
    const duplicate = await processProviderWebhook({
      providerReference: "provider-1",
      signature: "secret",
      status: "confirmed"
    });

    expect(first.accepted).toBe(true);
    expect(first.duplicate).toBe(false);
    expect(duplicate.duplicate).toBe(true);
    expect(mockDb.entitlement.upsert).toHaveBeenCalledOnce();
    expect(mockDb.notification.create).toHaveBeenCalledOnce();
  });
});
