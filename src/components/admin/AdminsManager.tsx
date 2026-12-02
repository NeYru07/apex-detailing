"use client";

import { useState, useTransition } from "react";
import { Check, Trash2, X } from "lucide-react";
import {
  approveAdmin,
  deleteAdmin,
  rejectAdmin,
} from "@/app/d-panel/admin-actions";
import { ConfirmModal } from "./Modal";

interface AdminRow {
  id: string;
  username: string;
  email: string;
  role: "OWNER" | "ADMIN";
  status: "PENDING" | "ACTIVE";
  createdAtLabel: string;
}

type Confirm = { kind: "reject" | "delete"; admin: AdminRow } | null;

export function AdminsManager({
  admins,
  selfId,
}: {
  admins: AdminRow[];
  selfId: string;
}) {
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const pendingCount = admins.filter((a) => a.status === "PENDING").length;

  const close = () => {
    setConfirm(null);
    setError(null);
  };

  const approve = (id: string) =>
    startTransition(async () => {
      setError(null);
      const result = await approveAdmin(id);
      if (!result.ok) setError(result.error);
    });

  const runConfirmed = () => {
    if (!confirm) return;
    const { kind, admin } = confirm;
    startTransition(async () => {
      const result =
        kind === "reject"
          ? await rejectAdmin(admin.id)
          : await deleteAdmin(admin.id);
      if (result.ok) close();
      else setError(result.error);
    });
  };

  return (
    <div>
      <h2 className="font-display text-xl">Администраторы</h2>
      <p className="mt-2 text-sm text-zinc-400">
        {pendingCount > 0
          ? `Заявок на рассмотрении: ${pendingCount}.`
          : "Новых заявок нет."}{" "}
        Подтвердить, отклонить или удалить можно здесь.
      </p>

      {error && !confirm && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="glass mt-6 overflow-x-auto rounded-3xl">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              {["Пользователь", "Почта", "Статус", "Регистрация", ""].map(
                (h) => (
                  <th
                    key={h || "actions"}
                    scope="col"
                    className="px-4 py-3 font-medium"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {admins.map((a) => (
              <tr key={a.id} className="transition hover:bg-white/[0.03]">
                <th scope="row" className="px-4 py-3.5 font-medium">
                  {a.username}
                  {a.id === selfId && (
                    <span className="ml-2 text-xs font-normal text-zinc-500">
                      (вы)
                    </span>
                  )}
                </th>
                <td className="px-4 py-3.5 text-zinc-300">{a.email}</td>
                <td className="px-4 py-3.5">
                  {a.role === "OWNER" ? (
                    <span className="rounded-full bg-accent/15 px-3 py-1 text-xs text-accent">
                      Владелец
                    </span>
                  ) : a.status === "PENDING" ? (
                    <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs text-amber-300">
                      Ожидает подтверждения
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-300">
                      Активен
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-zinc-500">
                  {a.createdAtLabel}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-2">
                    {a.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => approve(a.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-accent-strong disabled:opacity-60"
                        >
                          <Check className="size-3.5" aria-hidden />
                          Подтвердить
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirm({ kind: "reject", admin: a })
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-red-500/10 hover:text-red-400"
                        >
                          <X className="size-3.5" aria-hidden />
                          Отклонить
                        </button>
                      </>
                    )}
                    {a.status === "ACTIVE" && a.role === "ADMIN" && (
                      <button
                        type="button"
                        aria-label={`Удалить: ${a.username}`}
                        onClick={() => setConfirm({ kind: "delete", admin: a })}
                        className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={confirm !== null}
        title={
          confirm?.kind === "reject"
            ? "Отклонить заявку?"
            : "Удалить администратора?"
        }
        message={
          confirm?.kind === "reject"
            ? `Заявка «${confirm.admin.username}» будет удалена, человек получит письмо об отказе.`
            : confirm
              ? `«${confirm.admin.username}» потеряет доступ сразу, текущие сессии завершатся. Зарегистрироваться заново он сможет.`
              : ""
        }
        confirmLabel={confirm?.kind === "reject" ? "Отклонить" : "Удалить"}
        pending={pending}
        error={error}
        onConfirm={runConfirmed}
        onClose={close}
      />
    </div>
  );
}
