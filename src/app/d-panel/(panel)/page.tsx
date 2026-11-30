import type { Metadata } from "next";
import { BookingsTab } from "@/components/admin/BookingsTab";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Админ-панель: заявки",
  robots: { index: false, follow: false },
};

export default async function BookingsPage() {
  await requireAdmin();
  return (
    <>
      <h2 className="font-display text-xl">Записи в бокс</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Заявки с сайта: смена статуса и удаление.
      </p>
      <div className="mt-6">
        <BookingsTab />
      </div>
    </>
  );
}
