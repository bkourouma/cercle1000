import bcrypt from "bcryptjs";
import type { PrismaClient, PrimaryRole, UserStatus } from "@prisma/client";

import { getFixtureDb } from "@/tests/integration/fixtures/database";

type CreateFixtureUserInput = {
  aiLevel?: string;
  country?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  password?: string;
  preferredLanguage?: string;
  primaryGoal?: string;
  primaryRole?: PrimaryRole;
  profession?: string;
  status?: UserStatus;
};

type FixtureUserRecord = {
  email: string;
  id: string;
  primaryRole: string;
  profile?: {
    firstName: string;
    lastName: string;
  } | null;
  status: string;
};

export async function createFixtureUser(
  input: CreateFixtureUserInput = {},
  client: PrismaClient = getFixtureDb()
) {
  const password = input.password ?? "Password123!";
  const passwordHash = await bcrypt.hash(password, 12);
  const timestamp = Date.now();

  const user = await client.user.create({
    data: {
      email: input.email ?? `fixture-${timestamp}@example.com`,
      emailVerifiedAt: input.status === "pending_verification" ? null : new Date(),
      passwordHash,
      primaryRole: input.primaryRole ?? "member_free",
      profile: {
        create: {
          aiLevel: input.aiLevel ?? "debutant",
          country: input.country ?? "CI",
          firstName: input.firstName ?? "Awa",
          lastName: input.lastName ?? "Traore",
          preferredLanguage: input.preferredLanguage ?? "fr",
          primaryGoal: input.primaryGoal ?? "Automatiser mes processus",
          profession: input.profession ?? "Consultante"
        }
      },
      status: input.status ?? "active"
    },
    include: {
      profile: true
    }
  });

  return {
    password,
    user
  };
}

export function buildFixtureSession(user: FixtureUserRecord) {
  const fullName = [user.profile?.firstName, user.profile?.lastName].filter(Boolean).join(" ").trim();

  return {
    user: {
      email: user.email,
      id: user.id,
      name: fullName || user.email,
      role: user.primaryRole,
      status: user.status
    }
  };
}

export async function createMemberFixture(
  input: Omit<CreateFixtureUserInput, "primaryRole"> = {},
  client?: PrismaClient
) {
  return createFixtureUser(
    {
      ...input,
      primaryRole: "member_free"
    },
    client
  );
}

export async function createAdminFixture(
  input: Omit<CreateFixtureUserInput, "primaryRole"> = {},
  client?: PrismaClient
) {
  return createFixtureUser(
    {
      ...input,
      primaryRole: "admin"
    },
    client
  );
}
