import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
// Первый деплой удобно запустить с CSP_REPORT_ONLY=1: нарушения только пишутся в консоль, ничего не блокируется
const cspHeader =
  process.env.CSP_REPORT_ONLY === "1"
    ? "Content-Security-Policy-Report-Only"
    : "Content-Security-Policy";

const csp = [
  "default-src 'self'",
  // 'unsafe-inline': Next вставляет inline-скрипты гидрации
  // 'wasm-unsafe-eval': декодер Draco для 3D-модели работает на WebAssembly
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "frame-src https://www.openstreetmap.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
        { key: cspHeader, value: csp },
      ]
    : []),
];

const mediaCache = [
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,

  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: isProd ? 14400 : 1,
    // внешние домены убраны: все фото теперь локальные (меньше поверхности для SSRF через оптимизатор).
    // Если вернёте внешние картинки, добавьте сюда remotePatterns
  },

  // НЕ УДАЛЯТЬ: через это правило Tailwind обрабатывает CSS в Turbopack. Без него сайт остаётся без стилей
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/d-panel/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      // :path+ (а не :path*), чтобы не затронуть сами страницы /portfolio
      ...["models", "draco", "hero", "portfolio"].map((dir) => ({
        source: `/${dir}/:path+`,
        headers: mediaCache,
      })),
    ];
  },
};

export default nextConfig;
