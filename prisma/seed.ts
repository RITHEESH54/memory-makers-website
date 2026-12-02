
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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

async function main() {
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

  console.log("All 17 services imported successfully!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
