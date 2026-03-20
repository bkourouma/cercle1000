import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUserRepository = {
  createUserWithProfile: vi.fn(),
  findByEmail: vi.fn(),
  getDashboardState: vi.fn(),
  getProfile: vi.fn(),
  markEmailVerified: vi.fn(),
  updateLastLogin: vi.fn(),
  updatePasswordHash: vi.fn(),
  updateProfile: vi.fn()
};

const mockTokenRepository = {
  consumeEmailVerificationToken: vi.fn(),
  consumePasswordResetToken: vi.fn(),
  createEmailVerificationToken: vi.fn(),
  createPasswordResetToken: vi.fn()
};

const mockSendEmailVerification = vi.fn();
const mockSendWelcomeNotification = vi.fn();
const mockSendPasswordResetNotification = vi.fn();

vi.mock("@/lib/auth/user-repository", () => ({
  userRepository: mockUserRepository
}));

vi.mock("@/lib/auth/token-repository", () => ({
  tokenRepository: mockTokenRepository
}));

vi.mock("@/lib/notifications/email-verification", () => ({
  sendEmailVerification: mockSendEmailVerification
}));

vi.mock("@/lib/notifications/service", () => ({
  sendPasswordResetNotification: mockSendPasswordResetNotification,
  sendWelcomeNotification: mockSendWelcomeNotification
}));

vi.mock("@/lib/env", () => ({
  getEnv: () => ({
    APP_BASE_URL: "http://localhost:3000"
  })
}));

describe("auth flows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a member and creates a verification link", async () => {
    const { registerUser } = await import("@/lib/auth/user-service");

    mockUserRepository.findByEmail.mockResolvedValue(null);
    mockUserRepository.createUserWithProfile.mockResolvedValue({
      email: "new.member@example.com",
      id: "user-1",
      primaryRole: "member_free",
      profile: {
        firstName: "Awa",
        lastName: "Traore"
      },
      status: "pending_verification"
    });
    mockTokenRepository.createEmailVerificationToken.mockResolvedValue({ id: "verify-1" });

    const result = await registerUser({
      aiLevel: "debutant",
      country: "CI",
      email: "new.member@example.com",
      firstName: "Awa",
      lastName: "Traore",
      password: "Password123!",
      preferredLanguage: "fr",
      primaryGoal: "Apprendre",
      profession: "Consultante"
    });

    expect(result.email).toBe("new.member@example.com");
    expect(result.status).toBe("pending_verification");
    expect(result.verificationUrl).toContain("/api/auth/verify-email?token=");
    expect(mockTokenRepository.createEmailVerificationToken).toHaveBeenCalledOnce();
    expect(mockSendEmailVerification).toHaveBeenCalledOnce();
  });

  it("authenticates a verified member with a persisted password hash", async () => {
    const { authenticateCredentials } = await import("@/lib/auth/user-service");
    const passwordHash = await bcrypt.hash("Password123!", 12);

    mockUserRepository.findByEmail.mockResolvedValue({
      email: "member@example.com",
      emailVerifiedAt: new Date(),
      id: "user-1",
      passwordHash,
      primaryRole: "member_free",
      profile: {
        firstName: "Awa",
        lastName: "Traore"
      },
      status: "active"
    });
    mockUserRepository.updateLastLogin.mockResolvedValue({
      email: "member@example.com",
      id: "user-1",
      primaryRole: "member_free",
      profile: {
        firstName: "Awa",
        lastName: "Traore"
      },
      status: "active"
    });

    const result = await authenticateCredentials({
      email: "member@example.com",
      password: "Password123!"
    });

    expect(result.id).toBe("user-1");
    expect(result.role).toBe("member_free");
    expect(mockUserRepository.updateLastLogin).toHaveBeenCalledOnce();
  });

  it("consumes a reset token and updates the stored password hash", async () => {
    const { resetPassword } = await import("@/lib/auth/user-service");

    mockTokenRepository.consumePasswordResetToken.mockResolvedValue({
      id: "reset-1",
      userId: "user-1"
    });
    mockUserRepository.updatePasswordHash.mockResolvedValue({
      email: "member@example.com",
      id: "user-1",
      primaryRole: "member_free",
      profile: {
        firstName: "Awa",
        lastName: "Traore"
      },
      status: "active"
    });

    const result = await resetPassword({
      newPassword: "Updated123!",
      token: "plain-reset-token"
    });

    expect(result.updated).toBe(true);
    expect(mockUserRepository.updatePasswordHash).toHaveBeenCalledOnce();
  });
});
