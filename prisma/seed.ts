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

const LEGACY_DEMO_TITLES = [
  "BMW M4 Competition",
  "BMW M4 (F82)",
  "Ferrari 488 GTB",
  "Lamborghini Urus",
];

const demoCases: Prisma.PortfolioCaseCreateManyInput[] = [
  {
    carTitle: "BMW M4 (G82)",
    category: "film",
    workSummary: "Оклейка зон риска PPF-плёнкой, полировка перед оклейкой",
    materials: "Llumar",
    duration: "3 дня",
    imageUrl: "/portfolio/bmw-m4-g82.jpg",
  },
  {
    carTitle: "Ferrari 488",
    category: "polishing",
    workSummary: "Восстановительная полировка и керамика в 2 слоя",
    materials: "Нанокерамика, 2 слоя",
    duration: "3 дня",
    imageUrl: "/portfolio/ferrari-488.jpg",
  },
  {
    carTitle: "Lamborghini Huracán",
    category: "film",
    workSummary: "Полная защитная оклейка кузова",
    materials: "SunTek",
    duration: "7 дней",
    imageUrl: "/portfolio/lamborghini-huracan.jpg",
  },
  {
    carTitle: "Zeekr 001",
    category: "soundproof",
    workSummary: "Шумоизоляция дверей, пола и арок",
    materials: "Krytex",
    duration: "4 дня",
    imageUrl: "/portfolio/zeekr-001.jpg",
  },
  {
    carTitle: "Porsche Cayenne",
    category: "cleaning",
    workSummary: "Глубокая химчистка салона: сиденья, потолок, ковры",
    materials: "Профессиональная химия",
    duration: "1 день",
    imageUrl: "/portfolio/porsche-cayenne.jpg",
  },
];

async function main() {
  if ((await prisma.service.count()) === 0) {
    await prisma.service.createMany({ data: services });
    console.log(`Seeded ${services.length} services`);
  }

  // Демо-кейсы пересоздаются при каждом сиде; реальные кейсы с другими названиями не трогаем
  await prisma.portfolioCase.deleteMany({
    where: {
      carTitle: {
        in: [...LEGACY_DEMO_TITLES, ...demoCases.map((c) => c.carTitle)],
      },
    },
  });
  await prisma.portfolioCase.createMany({ data: demoCases });
  console.log(`Seeded ${demoCases.length} demo cases`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
