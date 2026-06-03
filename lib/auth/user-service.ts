import type { UserStatus } from "@prisma/client";

import { ConflictError, NotFoundError, UnauthorizedError } from "@/lib/errors";
import { getEnv } from "@/lib/env";
import {
  createOpaqueToken,
  hashOpaqueToken,
  hashPassword,
  verifyPassword
} from "@/lib/auth/password-service";
import { buildAbsoluteUrl } from "@/lib/request-origin";
import { tokenRepository } from "@/lib/auth/token-repository";
import { userRepository } from "@/lib/auth/user-repository";
import { sendEmailVerification } from "@/lib/notifications/email-verification";
import { sendPasswordResetNotification, sendWelcomeNotification } from "@/lib/notifications/service";
import { attachReferralToNewUser } from "@/lib/referrals/attribution-service";
import type {
  LoginInput,
  PasswordResetConfirmInput,
  PasswordResetRequestInput,
  RegisterInput
} from "@/lib/validation/auth";
import { profileSchema } from "@/lib/validation/profile";

const EMAIL_VERIFICATION_WINDOW_MS = 48 * 60 * 60 * 1000;
const PASSWORD_RESET_WINDOW_MS = 2 * 60 * 60 * 1000;

type UrlOptions = {
  baseUrl?: string;
};

function buildUserName(profile?: { firstName: string; lastName: string } | null) {
  if (!profile) {
    return null;
  }

  return `${profile.firstName} ${profile.lastName}`.trim();
}

function mapUserSummary(user: {
  id: string;
  email: string;
  primaryRole: string;
  status: UserStatus;
  profile?: {
    firstName: string;
    lastName: string;
  } | null;
}) {
  return {
    id: user.id,
    email: user.email,
    role: user.primaryRole,
    status: user.status,
    name: buildUserName(user.profile)
  };
}

function resolveBaseUrl(baseUrl?: string) {
  return baseUrl ?? getEnv().APP_BASE_URL;
}

export async function registerUser(input: RegisterInput, options: UrlOptions = {}) {
  const existingUser = await userRepository.findByEmail(input.email);

  if (existingUser) {
    throw new ConflictError("An account already exists for this email address.");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await userRepository.createUserWithProfile({
    email: input.email,
    passwordHash,
    firstName: input.firstName,
    lastName: input.lastName,
    country: input.country,
    profession: input.profession,
    aiLevel: input.aiLevel,
    primaryGoal: input.primaryGoal,
    preferredLanguage: input.preferredLanguage
  });

  const referralAttribution = await attachReferralToNewUser({
    captureContext: "registration",
    capturedFrom: input.referralSource ?? "signup",
    referralCode: input.referralCode || null,
    referredUserId: user.id
  });

  const rawToken = createOpaqueToken();
  await tokenRepository.createEmailVerificationToken({
    userId: user.id,
    identifier: user.email,
    tokenHash: hashOpaqueToken(rawToken),
    expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_WINDOW_MS)
  });

  const verificationUrl = buildAbsoluteUrl(
    resolveBaseUrl(options.baseUrl),
    `/api/auth/verify-email?token=${encodeURIComponent(rawToken)}`
  );

  await Promise.all([
    sendEmailVerification(user.id, user.email, verificationUrl),
    sendWelcomeNotification(user.id, user.email)
  ]);

  return {
    ...mapUserSummary(user),
    referralAttribution: referralAttribution
      ? {
          id: referralAttribution.id,
          referrerUserId: referralAttribution.referrerUserId,
          status: referralAttribution.status
        }
      : null,
    verificationUrl
  };
}

export async function authenticateCredentials(input: LoginInput) {
  const user = await userRepository.findByEmail(input.email);

  if (!user) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  const passwordMatches = await verifyPassword(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  if (user.status !== "active" || !user.emailVerifiedAt) {
    throw new UnauthorizedError("Votre compte doit être vérifié avant la connexion.");
  }

  const updatedUser = await userRepository.updateLastLogin(user.id, new Date());
  return mapUserSummary(updatedUser);
}

export async function createPasswordResetRequest(
  input: PasswordResetRequestInput,
  options: UrlOptions = {}
) {
  const user = await userRepository.findByEmail(input.email);

  if (!user) {
    return { accepted: true };
  }

  const rawToken = createOpaqueToken();
  await tokenRepository.createPasswordResetToken({
    userId: user.id,
    identifier: user.email,
    tokenHash: hashOpaqueToken(rawToken),
    expiresAt: new Date(Date.now() + PASSWORD_RESET_WINDOW_MS)
  });

  const resetUrl = buildAbsoluteUrl(
    resolveBaseUrl(options.baseUrl),
    `/mot-de-passe-oublie?token=${encodeURIComponent(rawToken)}`
  );
  await sendPasswordResetNotification(user.id, user.email, resetUrl);

  return {
    accepted: true,
    resetUrl
  };
}

export async function resetPassword(input: PasswordResetConfirmInput) {
  const token = await tokenRepository.consumePasswordResetToken(hashOpaqueToken(input.token));

  if (!token) {
    throw new UnauthorizedError("This password reset link is invalid or expired.");
  }

  const passwordHash = await hashPassword(input.newPassword);
  const user = await userRepository.updatePasswordHash(token.userId, passwordHash);

  return {
    updated: true,
    user: mapUserSummary(user)
  };
}

export async function verifyEmailAddress(token: string) {
  const verificationToken = await tokenRepository.consumeEmailVerificationToken(
    hashOpaqueToken(token)
  );

  if (!verificationToken) {
    throw new UnauthorizedError("Ce lien de vérification est invalide ou expiré.");
  }

  const user = await userRepository.markEmailVerified(verificationToken.userId, new Date());

  return {
    verified: true,
    user: mapUserSummary(user)
  };
}

export async function getCurrentProfile(userId: string) {
  const profile = await userRepository.getProfile(userId);

  if (!profile) {
    throw new NotFoundError("Profile not found.");
  }

  return profile;
}

export async function updateCurrentProfile(userId: string, input: unknown) {
  const payload = profileSchema.parse(input);
  return userRepository.updateProfile(userId, {
    ...payload,
    phone: payload.phone ?? null
  });
}

export async function getDashboardState(userId: string) {
  const dashboardState = await userRepository.getDashboardState(userId);

  if (!dashboardState.user) {
    throw new NotFoundError("User not found.");
  }

  return {
    ...dashboardState,
    name: buildUserName(dashboardState.user.profile)
  };
}
