import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });
}

export const db = global.prismaGlobal ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prismaGlobal = db;
}

export type DatabaseClient = typeof db;

export async function withDbTransaction<T>(callback: (client: DatabaseClient) => Promise<T>) {
  return db.$transaction((client) => callback(client as DatabaseClient));
}
