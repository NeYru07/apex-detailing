import type { Metadata } from "next";
import { ServicesManager } from "@/components/admin/ServicesManager";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Админ-панель: услуги",
  robots: { index: false, follow: false },
};

export default async function ServicesAdminPage() {
  await requireAdmin();
  const services = await prisma.service.findMany({
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });
  return <ServicesManager services={services} />;
}
