export interface HeroSlide {
  label: string;
  alt: string;
  poster?: string; // кадр-заставка в public/hero/
  video?: { mp4: string; webm?: string };
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    label: "Мойка авто перед работой",
    alt: "Мастер тщательно моет автомобиль перед проведением работы",
    poster: "/hero/bmw-m4-g82.jpg",
    video: { mp4: "/hero/film.mp4", webm: "/hero/film.webm" },
  },
  {
    label: "Полировка и керамика",
    alt: "Мастер полирует кузов автомобиля",
    poster: "/hero/ferrari-488.jpg",
    video: { mp4: "/hero/polish.mp4", webm: "/hero/polish.webm" },
  },
  {
    label: "Готовый результат",
    alt: "Показываем готовый результат работы",
    poster: "/hero/lamborghini-huracan.jpg",
    video: { mp4: "/hero/wash.mp4", webm: "/hero/wash.webm" },
  },
];
