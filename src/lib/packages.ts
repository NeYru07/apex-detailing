export interface PackageDef {
  id: string;
  title: string;
  tagline: string;
  services: string[];
  bullets: string[];
  featured?: boolean;
}

export const PACKAGES: PackageDef[] = [
  {
    id: "risk",
    title: "Зона риска",
    tagline: "Защита самых уязвимых мест от сколов и песка",
    services: ["Зоны риска"],
    bullets: [
      "Капот, передний бампер, фары",
      "Зеркала, пороги и стойки",
      "Полиуретановая PPF-плёнка",
    ],
  },
  {
    id: "full",
    title: "Полная оклейка",
    tagline: "Весь кузов под невидимой бронёй",
    services: ["Кузов целиком"],
    bullets: [
      "Все внешние панели кузова",
      "Премиальная PPF-плёнка",
      "Гарантия на работы до 5 лет",
    ],
    featured: true,
  },
  {
    id: "detailing",
    title: "Детейлинг-комплекс",
    tagline: "Вернуть блеск и закрепить его керамикой",
    services: [
      "Восстановительная полировка",
      "Керамика 2 слоя",
      "Химчистка салона",
    ],
    bullets: [
      "Многоэтапная полировка ЛКП",
      "Керамика в 2 слоя",
      "Глубокая химчистка салона",
    ],
  },
];
