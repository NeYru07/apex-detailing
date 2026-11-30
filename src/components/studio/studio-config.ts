export const MODEL_URL = "/models/bmw_m4_g82.glb";
export const DRACO_PATH = "/draco/";

/** Модель ~45,75 ед. в длину: приводим к ~4,8 м. Перёд = +Z, земля y = 0. */
export const MODEL_SCALE = 4.8 / 45.75;
export const CAR_CENTER_Y = 0.7;

/** Материалы кузова, которые перекрашиваются. Крыша (карбон) остаётся карбоновой */
export const PAINT_MATERIALS: readonly string[] = ["CSR2_CarPaint"];

export type FinishId = "gloss" | "satin" | "matte";

export const FINISHES: {
  id: FinishId;
  label: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}[] = [
  {
    id: "gloss",
    label: "Глянец",
    metalness: 0.3,
    roughness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  },
  {
    id: "satin",
    label: "Сатин",
    metalness: 0.4,
    roughness: 0.5,
    clearcoat: 0.3,
    clearcoatRoughness: 0.3,
  },
  {
    id: "matte",
    label: "Мат",
    metalness: 0.2,
    roughness: 0.82,
    clearcoat: 0,
    clearcoatRoughness: 0.5,
  },
];

export const SWATCHES = [
  { name: "Чёрный", hex: "#0c0c0e" },
  { name: "Графит", hex: "#3a3d43" },
  { name: "Цемент", hex: "#8b9097" },
  { name: "Белый перламутр", hex: "#e9e6df" },
  { name: "Шампань", hex: "#c8b48b" },
  { name: "Бордо", hex: "#5b1522" },
  { name: "Изумруд", hex: "#10402f" },
  { name: "Ночной синий", hex: "#13264d" },
  { name: "Красный", hex: "#b5121b" },
  { name: "Оранжевый", hex: "#d4561f" },
] as const;

export type ViewId = "hero" | "front" | "side" | "rear" | "top";

/** Положение камеры в сферических координатах вокруг машины (theta = 0: спереди, π: сзади) */
export const VIEWS: {
  id: ViewId;
  label: string;
  theta: number;
  phi: number;
  radius: number;
}[] = [
  { id: "hero", label: "3/4", theta: 0.65, phi: 1.32, radius: 6.8 },
  { id: "front", label: "Спереди", theta: 0, phi: 1.4, radius: 5.6 },
  { id: "side", label: "Сбоку", theta: Math.PI / 2, phi: 1.5, radius: 7.8 },
  { id: "rear", label: "Сзади", theta: Math.PI, phi: 1.4, radius: 5.6 },
  { id: "top", label: "Сверху", theta: 0.5, phi: 0.18, radius: 10 },
];
