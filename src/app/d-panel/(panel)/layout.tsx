import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";
import { logout } from "../auth-actions";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();
  const isOwner = session.role === "OWNER";

  const [newBookings, pendingAdmins] = await Promise.all([
    prisma.booking.count({ where: { status: "NEW" } }),
    isOwner ? prisma.admin.count({ where: { status: "PENDING" } }) : 0,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl">Панель управления</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {session.username}
            <span className="ml-2 rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-zinc-300">
              {isOwner ? "Владелец" : "Администратор"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition hover:bg-white/10"
          >
            <ExternalLink className="size-4" aria-hidden />
            На сайт
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition hover:bg-white/10"
            >
              <LogOut className="size-4" aria-hidden />
              Выйти
            </button>
          </form>
        </div>
      </header>

      <div className="mt-8">
        <AdminNav
          newBookings={newBookings}
          pendingAdmins={pendingAdmins}
          isOwner={isOwner}
        />
      </div>

      <div className="mt-8">{children}</div>
    </div>
  );
}
