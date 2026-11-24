import type { Service } from "@/generated/prisma/client";

type ServiceCategory = Service["category"];

export const SERVICE_CATEGORIES: {
  key: ServiceCategory;
  label: string;
  hint: string;
}[] = [
  { key: "FILM", label: "Защитная оклейка", hint: "Полиуретановые PPF-плёнки" },
  { key: "WRAP", label: "Цветная оклейка", hint: "Винил вместо перекраса" },
  {
    key: "POLISHING",
    label: "Полировка и керамика",
    hint: "Восстановление и защита ЛКП",
  },
  { key: "CLEANING", label: "Мойка и химчистка", hint: "Кузов и салон" },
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

export function splitByExclusivity<T extends { exclusiveGroup: string | null }>(
  items: T[],
) {
  const groups = new Map<string, T[]>();
  const standalone: T[] = [];

  for (const item of items) {
    if (!item.exclusiveGroup) {
      standalone.push(item);
      continue;
    }
    const list = groups.get(item.exclusiveGroup) ?? [];
    list.push(item);
    groups.set(item.exclusiveGroup, list);
  }

  return {
    exclusive: [...groups.entries()].map(([key, groupItems]) => ({
      key,
      items: groupItems,
    })),
    standalone,
  };
}

/** Категории, где услуги взаимоисключающие (выбирается не более одной) */
export const EXCLUSIVE_CATEGORIES: readonly ServiceCategory[] = ["FILM"];

export const isExclusiveCategory = (category: ServiceCategory) =>
  EXCLUSIVE_CATEGORIES.includes(category);
