import type { Metadata } from "next";
import { PortfolioManager } from "@/components/admin/PortfolioManager";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Админ-панель: портфолио",
  robots: { index: false, follow: false },
};

const dateFmt = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short",
  timeZone: "Europe/Moscow",
});

export default async function PortfolioAdminPage() {
  await requireAdmin();
  const cases = await prisma.portfolioCase.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <PortfolioManager
      cases={cases.map((c) => ({
        id: c.id,
        carTitle: c.carTitle,
        category: c.category,
        workSummary: c.workSummary,
        materials: c.materials,
        duration: c.duration ?? "",
        imageUrl: c.imageUrl,
        createdAtLabel: dateFmt.format(c.createdAt),
      }))}
    />
  );
}
