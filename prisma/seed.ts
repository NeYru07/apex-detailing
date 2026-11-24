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
    exclusiveGroup: "film-coverage",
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
    exclusiveGroup: "film-coverage",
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
    exclusiveGroup: "film-coverage",
  },

  {
    title: "Смена цвета: кузов целиком",
    category: "WRAP",
    description:
      "Оклейка цветным винилом вместо перекраса: глянец, мат или сатин.",
    priceClass1: 160000,
    priceClass2: 190000,
    priceClass3: 230000,
    duration: "6–8 дней",
    isPopular: true,
    exclusiveGroup: "wrap-coverage",
  },
  {
    title: "Смена цвета: капот и крыша",
    category: "WRAP",
    description:
      "Контрастные капот и крыша: яркий акцент без полной смены цвета.",
    priceClass1: 55000,
    priceClass2: 65000,
    priceClass3: 75000,
    duration: "2 дня",
    isPopular: false,
    exclusiveGroup: "wrap-coverage",
  },
  {
    title: "Смена цвета: крыша",
    category: "WRAP",
    description: "Оклейка крыши в чёрный глянец или другой цвет.",
    priceClass1: 25000,
    priceClass2: 28000,
    priceClass3: 32000,
    duration: "1 день",
    isPopular: false,
    exclusiveGroup: "wrap-coverage",
  },
  {
    title: "Зеркала и спойлер в цвет",
    category: "WRAP",
    description: "Оклейка зеркал, спойлера и мелких элементов кузова.",
    priceClass1: 12000,
    priceClass2: 14000,
    priceClass3: 16000,
    duration: "1 день",
    isPopular: false,
    exclusiveGroup: null,
  },
  {
    title: "Хром-делит",
    category: "WRAP",
    description:
      "Окрашивание хромированных деталей плёнкой в чёрный глянец или мат.",
    priceClass1: 28000,
    priceClass2: 32000,
    priceClass3: 38000,
    duration: "1 день",
    isPopular: false,
    exclusiveGroup: null,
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
    exclusiveGroup: null,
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
    exclusiveGroup: null,
  },

  {
    title: "Экспресс-мойка",
    category: "CLEANING",
    description: "Бесконтактная предмойка и ручная двухфазная мойка кузова.",
    priceClass1: 2500,
    priceClass2: 3000,
    priceClass3: 3500,
    duration: "1 час",
    isPopular: false,
    exclusiveGroup: "wash",
  },
  {
    title: "Премиум-мойка с деконтаминацией",
    category: "CLEANING",
    description:
      "Удаление битума и металлических вкраплений, ручная мойка и сушка.",
    priceClass1: 7000,
    priceClass2: 8500,
    priceClass3: 10000,
    duration: "3–4 часа",
    isPopular: true,
    exclusiveGroup: "wash",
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
    exclusiveGroup: null,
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
    exclusiveGroup: null,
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
  {
    carTitle: "Audi RS6 Avant",
    category: "wrap",
    workSummary: "Смена цвета на матовый серый винил вместо перекраса",
    materials: "Винил, матовый",
    duration: "6 дней",
    imageUrl: "/portfolio/audi-rs6-wrap.jpg",
  },
];

async function main() {
  for (const s of services) {
    const existing = await prisma.service.findFirst({
      where: { title: s.title },
      select: { id: true },
    });
    if (!existing) {
      await prisma.service.create({ data: s });
    } else {
      await prisma.service.update({
        where: { id: existing.id },
        data: { exclusiveGroup: s.exclusiveGroup ?? null },
      });
    }
  }
  console.log(`Services synced: ${services.length}`);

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
