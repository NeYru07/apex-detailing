import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Jost } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";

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

export const metadata: Metadata = {
  title: {
    default: "APEX DETAILING: защитная оклейка и детейлинг",
    template: "%s · APEX DETAILING",
  },
  description:
    "Защитная и цветная оклейка, детейлинг-мойка, полировка, керамика, шумоизоляция. Премиальные материалы, гарантия до 5 лет, охраняемый бокс.",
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
        <div
          aria-hidden
          className="ambient pointer-events-none fixed inset-0 -z-10"
        />
        <Providers>
          <HideOnAdmin>
            <Header />
          </HideOnAdmin>
          <main className="min-h-dvh">{children}</main>
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
        </Providers>
      </body>
    </html>
  );
}
