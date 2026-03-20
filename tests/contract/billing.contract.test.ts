import { beforeEach, describe, expect, it, vi } from "vitest";

describe("billing API contracts", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns the published offers contract", async () => {
    const listOffers = vi.fn(async () => [
      {
        description: "Acces premium mensuel",
        id: "offer-1",
        name: "Premium Mensuel",
        priceAmount: 15000,
        priceCurrency: "XOF",
        slug: "premium-monthly",
        status: "published"
      }
    ]);

    vi.doMock("@/lib/billing/offer-service", () => ({
      listOffers
    }));

    const { GET } = await import("@/app/api/offers/route");
    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      items: [
        {
          description: "Acces premium mensuel",
          id: "offer-1",
          name: "Premium Mensuel",
          priceAmount: 15000,
          priceCurrency: "XOF",
          slug: "premium-monthly",
          status: "published"
        }
      ]
    });
  });

  it("returns the checkout session contract", async () => {
    const requireSession = vi.fn(async () => ({
      user: {
        id: "user-1"
      }
    }));
    const createCheckoutSession = vi.fn(async () => ({
      amount: 15000,
      currency: "XOF",
      providerName: "mockpay",
      providerReference: "provider-1",
      status: "pending_confirmation",
      transactionId: "txn-1"
    }));

    vi.doMock("@/lib/auth/server-auth", () => ({
      requireSession
    }));
    vi.doMock("@/lib/billing/checkout-service", () => ({
      createCheckoutSession
    }));

    const { POST } = await import("@/app/api/checkout/sessions/route");
    const response = await POST(
      new Request("http://localhost/api/checkout/sessions", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          offerId: "offer-1",
          paymentMethodType: "mobile_money"
        })
      })
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      amount: 15000,
      currency: "XOF",
      providerName: "mockpay",
      providerReference: "provider-1",
      status: "pending_confirmation",
      transactionId: "txn-1"
    });
  });
});
