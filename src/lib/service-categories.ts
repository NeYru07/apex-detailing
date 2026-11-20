import type { Service } from "@/generated/prisma/client";

type ServiceCategory = Service["category"];

export const SERVICE_CATEGORIES: {
  key: ServiceCategory;
  label: string;
  hint: string;
}[] = [
  { key: "FILM", label: "Защитная оклейка", hint: "Полиуретановые PPF-плёнки" },
  {
    key: "POLISHING",
    label: "Полировка и керамика",
    hint: "Восстановление и защита ЛКП",
  },
  { key: "CLEANING", label: "Химчистка", hint: "Салон и интерьер" },
  { key: "SOUNDPROOF", label: "Шумоизоляция", hint: "Тишина в салоне" },
];

export function groupByCategory<T extends { category: ServiceCategory }>(
  items: T[],
) {
  return SERVICE_CATEGORIES.map((c) => ({
    ...c,
    items: items.filter((i) => i.category === c.key),
  })).filter((g) => g.items.length > 0);
}

/** Категории, где услуги взаимоисключающие (выбирается не более одной) */
export const EXCLUSIVE_CATEGORIES: readonly ServiceCategory[] = ["FILM"];

export const isExclusiveCategory = (category: ServiceCategory) =>
  EXCLUSIVE_CATEGORIES.includes(category);
