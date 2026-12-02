
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatabaseUrl(): string {
  const host = process.env.DB_HOST;
  const port = process.env.DB_PORT || "3306";
  const database = process.env.DB_NAME;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;

  if (
    host &&
    database &&
    user &&
    password !== undefined
  ) {
    return (
      `mysql://${encodeURIComponent(user)}:` +
      `${encodeURIComponent(password)}@${host}:${port}/` +
      `${encodeURIComponent(database)}`
    );
  }

  // Local development fallback.
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("Database connection is not configured.");
  }

  return databaseUrl;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: getDatabaseUrl(),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
