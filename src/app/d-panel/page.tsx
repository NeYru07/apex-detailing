import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { BookingsTab } from "@/components/admin/BookingsTab";
import { ContentTab } from "@/components/admin/ContentTab";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { logout } from "./auth-actions";

export const metadata: Metadata = {
  title: "Админ-панель",
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export default async function AdminPage({ searchParams }: Props) {
  if (!(await getSession())) {
    return (
      <div className="grid min-h-dvh place-items-center px-6">
        <LoginForm />
      </div>
    );
  }

  const { tab } = await searchParams;
  const active = tab === "content" ? "content" : "bookings";
  const newCount = await prisma.booking.count({ where: { status: "NEW" } });

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl">Панель управления</h1>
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
        <AdminTabs active={active} newCount={newCount} />
      </div>

      <div className="mt-8">
        {active === "bookings" ? <BookingsTab /> : <ContentTab />}
      </div>
    </div>
  );
}
