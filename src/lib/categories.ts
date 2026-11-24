export const PORTFOLIO_CATEGORIES = [
  { slug: "film", label: "Антигравийная плёнка" },
  { slug: "wrap", label: "Цветная оклейка" },
  { slug: "polishing", label: "Полировка и керамика" },
  { slug: "cleaning", label: "Мойка и химчистка" },
  { slug: "soundproof", label: "Шумоизоляция" },
] as const;

export type PortfolioCategorySlug =
  (typeof PORTFOLIO_CATEGORIES)[number]["slug"];

export const categoryLabel = (slug: string) =>
  PORTFOLIO_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;

export const isCategorySlug = (
  value: unknown,
): value is PortfolioCategorySlug =>
  PORTFOLIO_CATEGORIES.some((c) => c.slug === value);

export const CATEGORY_SLUGS = PORTFOLIO_CATEGORIES.map((c) => c.slug) as [
  PortfolioCategorySlug,
  ...PortfolioCategorySlug[],
];
