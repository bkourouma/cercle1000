import { beforeEach, describe, expect, it, vi } from "vitest";

describe("auth API contracts", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns the registration contract with persisted identity metadata", async () => {
    const registerUser = vi.fn(async () => ({
      email: "new.member@example.com",
      id: "user-1",
      primaryRole: "member_free",
      status: "pending_verification",
      verificationUrl: "http://localhost:3000/api/auth/verify-email?token=verify-1"
    }));

    vi.doMock("@/lib/auth/user-service", () => ({
      registerUser
    }));

    const { POST } = await import("@/app/api/auth/register/route");
    const response = await POST(
      new Request("http://localhost/api/auth/register", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          aiLevel: "debutant",
          country: "CI",
          email: "new.member@example.com",
          firstName: "Awa",
          lastName: "Traore",
          password: "Password123!",
          preferredLanguage: "fr",
          primaryGoal: "Automatiser mes processus",
          profession: "Consultante"
        })
      })
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      email: "new.member@example.com",
      id: "user-1",
      primaryRole: "member_free",
      status: "pending_verification",
      verificationUrl: expect.stringContaining("/api/auth/verify-email?token=")
    });
  });

  it("returns the authenticated profile contract", async () => {
    const auth = vi.fn(async () => ({
      user: {
        id: "user-1"
      }
    }));
    const getCurrentProfile = vi.fn(async () => ({
      aiLevel: "debutant",
      country: "CI",
      email: "member@example.com",
      firstName: "Awa",
      id: "user-1",
      lastName: "Traore",
      preferredLanguage: "fr",
      primaryGoal: "Automatiser mes processus",
      profession: "Consultante",
      status: "active"
    }));

    vi.doMock("@/auth", () => ({
      auth
    }));
    vi.doMock("@/lib/auth/user-service", () => ({
      getCurrentProfile,
      updateCurrentProfile: vi.fn()
    }));

    const { GET } = await import("@/app/api/me/profile/route");
    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      aiLevel: "debutant",
      country: "CI",
      email: "member@example.com",
      firstName: "Awa",
      id: "user-1",
      lastName: "Traore",
      preferredLanguage: "fr",
      primaryGoal: "Automatiser mes processus",
      profession: "Consultante",
      status: "active"
    });
  });
});
