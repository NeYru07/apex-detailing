import type { Metadata } from "next";
import { AdminsManager } from "@/components/admin/AdminsManager";
import { requireOwner } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Админ-панель: администраторы",
  robots: { index: false, follow: false },
};

const dateFmt = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Moscow",
});

export default async function AdminsPage() {
  const session = await requireOwner();

  // незавершённые регистрации (UNVERIFIED) владельцу не показываем
  const admins = await prisma.admin.findMany({
    where: { status: { in: ["PENDING", "ACTIVE"] } },
    orderBy: [{ status: "asc" }, { role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return (
    <AdminsManager
      selfId={session.id}
      admins={admins.map((a) => ({
        id: a.id,
        username: a.username,
        email: a.email,
        role: a.role,
        status: a.status as "PENDING" | "ACTIVE",
        createdAtLabel: dateFmt.format(a.createdAt),
      }))}
    />
  );
}
