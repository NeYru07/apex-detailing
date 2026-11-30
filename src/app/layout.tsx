import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Jost } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/lib/site";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});
const jost = Jost({
  subsets: ["latin", "cyrillic"],
  variable: "--font-jost",
  display: "swap",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const title = `${SITE.name}: оклейка, полировка и детейлинг`;
const description =
  "Защитная и цветная оклейка, детейлинг-мойка, полировка, керамика, шумоизоляция. Премиальные материалы, гарантия до 5 лет, охраняемый бокс.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: `%s · ${SITE.name}` },
  description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: SITE.name,
    title,
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.jpg"],
  },
  // демо-сайт с вымышленными данными не должен попадать в поисковую выдачу
  robots: SITE.demo.enabled
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#09090b" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ru"
      data-accent={SITE.theme.accent}
      className={`${inter.variable} ${jost.variable} ${cormorant.variable}`}
    >
      <body className="font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-zinc-950"
        >
          Перейти к содержимому
        </a>
        <div
          aria-hidden
          className="ambient pointer-events-none fixed inset-0 -z-10"
        />
        <JsonLd />
        <Providers>
          <HideOnAdmin>
            <Header />
          </HideOnAdmin>
          <main id="main" className="min-h-dvh">
            {children}
          </main>
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
        </Providers>
      </body>
    </html>
  );
}
