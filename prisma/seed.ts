
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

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

  const fallback = process.env.DATABASE_URL;

  if (!fallback) {
    throw new Error("Database connection is not configured.");
  }

  return fallback;
}

const prisma = new PrismaClient({
  datasourceUrl: getDatabaseUrl(),
});

const services = [
  { name: "Catch the Stick Challenge", category: "games" },
  { name: "Car Race", category: "games" },
  { name: "Car Football", category: "games" },
  { name: "Ball Balancing", category: "games" },
  { name: "Snow Bowling", category: "games" },
  { name: "Balloon Shooting", category: "games" },
  { name: "Archery", category: "games" },
  { name: "Dart", category: "games" },
  { name: "Foosball", category: "games" },
  { name: "Air Hockey", category: "games" },
  { name: "VR Gaming", category: "games" },
  { name: "Instant Photo Booth", category: "photos" },
  { name: "360° Selfie Video Booth", category: "photos" },
  { name: "Magic Mirror", category: "photos" },
  { name: "On-site Photo Gift Printing", category: "gifts" },
  { name: "Return Gifts", category: "gifts" },
  { name: "Custom Products", category: "gifts" },
];

async function createInitialAdmin() {
  const adminCount = await prisma.admin.count();

  if (adminCount > 0) {
    console.log("Admin already exists. Skipping creation.");
    return;
  }

  const email = process.env.INITIAL_ADMIN_EMAIL
    ?.trim()
    .toLowerCase();

  const password = process.env.INITIAL_ADMIN_PASSWORD;

  const name =
    process.env.INITIAL_ADMIN_NAME?.trim() ||
    "Memory Makers Admin";

  if (!email || !password) {
    throw new Error(
      "INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD are required."
    );
  }

  if (password.length < 12) {
    throw new Error(
      "Initial admin password must be at least 12 characters."
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.admin.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  console.log("Initial Admin account created.");
}

async function main() {
  await createInitialAdmin();

  for (let index = 0; index < services.length; index++) {
    const service = services[index];

    const existing = await prisma.service.findFirst({
      where: {
        name: service.name,
        category: service.category,
      },
    });

    if (!existing) {
      await prisma.service.create({
        data: {
          ...service,
          sortOrder: index + 1,
        },
      });
    }
  }

  await prisma.siteSetting.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      businessName: "MEMORY MAKERS",
      websiteTitle: "MEMORY MAKERS",
    },
  });

  console.log("Default services and website settings are ready.");
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
