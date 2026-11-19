import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const services: Prisma.ServiceCreateManyInput[] = [
  {
    title: "Оклейка капота",
    category: "FILM",
    description: "Антигравийная полиуретановая плёнка на капот и крылья.",
    priceClass1: 45000,
    priceClass2: 52000,
    priceClass3: 60000,
    duration: "1 день",
    isPopular: false,
  },
  {
    title: "Зоны риска",
    category: "FILM",
    description: "Капот, передний бампер, фары, зеркала, пороги и стойки.",
    priceClass1: 95000,
    priceClass2: 110000,
    priceClass3: 130000,
    duration: "2–3 дня",
    isPopular: true,
  },
  {
    title: "Кузов целиком",
    category: "FILM",
    description: "Полная защитная оклейка кузова премиальной PPF-плёнкой.",
    priceClass1: 280000,
    priceClass2: 330000,
    priceClass3: 390000,
    duration: "5–7 дней",
    isPopular: true,
  },
  {
    title: "Восстановительная полировка",
    category: "POLISHING",
    description: "Многоэтапное удаление дефектов ЛКП, усиление глянца.",
    priceClass1: 35000,
    priceClass2: 42000,
    priceClass3: 50000,
    duration: "2 дня",
    isPopular: false,
  },
  {
    title: "Керамика 2 слоя",
    category: "POLISHING",
    description:
      "Нанокерамическое покрытие, гидрофобный эффект, защита от реагентов.",
    priceClass1: 40000,
    priceClass2: 48000,
    priceClass3: 56000,
    duration: "2 дня",
    isPopular: true,
  },
  {
    title: "Химчистка салона",
    category: "CLEANING",
    description: "Глубокая чистка потолка, сидений, пластика и ковров.",
    priceClass1: 18000,
    priceClass2: 22000,
    priceClass3: 27000,
    duration: "1 день",
    isPopular: false,
  },
  {
    title: "Полная шумоизоляция",
    category: "SOUNDPROOF",
    description: "Двери, пол, арки, багажник, подкапотное пространство.",
    priceClass1: 85000,
    priceClass2: 100000,
    priceClass3: 120000,
    duration: "4–5 дней",
    isPopular: false,
  },
];

async function main() {
  if ((await prisma.service.count()) > 0) {
    console.log("Services already seeded, skipping");
    return;
  }
  await prisma.service.createMany({ data: services });
  console.log(`Seeded ${services.length} services`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
