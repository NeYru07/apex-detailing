export interface HeroSlide {
  label: string;
  alt: string;
  src?: string;
  fallback: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    label: "BMW M4 (G82)",
    alt: "BMW M4 (G82)",
    src: "/hero/bmw-m4-g82.jpg",
    fallback: "radial-gradient(80% 70% at 70% 40%, #164e63 0%, #09090b 70%)",
  },
  {
    label: "Ferrari 488",
    alt: "Ferrari 488",
    src: "/hero/ferrari-488.jpg",
    fallback: "radial-gradient(80% 70% at 30% 45%, #7f1d1d 0%, #09090b 70%)",
  },
  {
    label: "Lamborghini Huracán",
    alt: "Lamborghini Huracán",
    src: "/hero/lamborghini-huracan.jpg",
    fallback: "radial-gradient(80% 70% at 60% 35%, #78350f 0%, #09090b 70%)",
  },
];
