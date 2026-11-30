/**
 * Единый источник контактных данных.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const SITE = {
  url: siteUrl,
  theme: {
    accent: "champagne",
  },
  name: "APEX DETAILING",
  phone: { display: "+7 (000) 000-00-00", href: "+70000000000" },
  email: "hello@apex-detailing.example",
  address: {
    city: "Москва",
    street: "ул. Примерная, д. 1, стр. 2, бокс 5",
    note: "Охраняемая территория, въезд со двора",
  },
  // Координаты бокса. Узнать: ПКМ по точке на карте → «Что здесь?»
  geo: { lat: 55.7558, lon: 37.6173 },
  schedule: [
    { days: "Пн–Пт", hours: "09:00–20:00" },
    { days: "Сб", hours: "10:00–18:00" },
    { days: "Вс", hours: "По предварительной записи" },
  ],
  requisites: [
    { label: "Организация", value: "ООО «АПЕКС ДЕТЕЙЛИНГ»" },
    { label: "ИНН", value: "0000000000" },
    { label: "КПП", value: "000000000" },
    { label: "ОГРН", value: "0000000000000" },
    { label: "Юридический адрес", value: "г. Москва, ул. Примерная, д. 1" },
  ],
  demo: {
    enabled: true,
    note: "Учебный проект: компания, контакты, цены и реквизиты вымышлены.",
  },
} as const;
