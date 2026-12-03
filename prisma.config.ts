
import "dotenv/config";
import { defineConfig } from "prisma/config";

function getDatabaseUrl(): string {
  const host = process.env.DB_HOST;
  const port = process.env.DB_PORT || "3306";
  const database = process.env.DB_NAME;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;

  // Prefer GoDaddy's automatically injected MySQL credentials.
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
  const fallbackUrl = process.env.DATABASE_URL;

  if (!fallbackUrl) {
    throw new Error("Database connection is not configured.");
  }

  return fallbackUrl;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
     seed: "tsx prisma/seed.ts",
  },
  engine: "classic",
  datasource: {
    url: getDatabaseUrl(),
  },
});
