import { PrismaClient } from "@prisma/client";

const fixtureTables = [
  "Notification",
  "FavoriteResource",
  "Certificate",
  "CertificatePolicy",
  "CouponRedemption",
  "PaymentTransaction",
  "Coupon",
  "Entitlement",
  "EntitlementRule",
  "Offer",
  "EventRegistration",
  "Event",
  "LessonProgress",
  "Lesson",
  "Module",
  "Course",
  "Resource",
  "SiteContent",
  "BlogPost",
  "PasswordResetToken",
  "VerificationToken",
  "Session",
  "RoleAssignment",
  "Profile",
  "User"
] as const;

let fixtureDb: PrismaClient | null = null;

function ensureFixtureDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set before running database-backed fixtures.");
  }
}

export function getFixtureDb() {
  ensureFixtureDatabaseUrl();

  if (!fixtureDb) {
    fixtureDb = new PrismaClient({
      log: ["error"]
    });
  }

  return fixtureDb;
}

export async function resetFixtureDatabase(client = getFixtureDb()) {
  await client.$executeRawUnsafe(
    `TRUNCATE TABLE ${fixtureTables.map((table) => `"${table}"`).join(", ")} RESTART IDENTITY CASCADE;`
  );
}

export async function withIsolatedDatabase<T>(
  run: (client: PrismaClient) => Promise<T>,
  client = getFixtureDb()
) {
  await resetFixtureDatabase(client);

  try {
    return await run(client);
  } finally {
    await resetFixtureDatabase(client);
  }
}

export async function disconnectFixtureDb() {
  if (fixtureDb) {
    await fixtureDb.$disconnect();
    fixtureDb = null;
  }
}
