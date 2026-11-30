"use client";

import { useMemo, useState, useTransition } from "react";
import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { deleteService } from "@/app/d-panel/service-actions";
import type { Service } from "@/generated/prisma/client";
import { formatRub } from "@/lib/pricing";
import { SERVICE_CATEGORIES } from "@/lib/service-categories";
import { ConfirmModal, Modal } from "./Modal";
import { Pagination } from "./Pagination";
import { ServiceForm } from "./ServiceForm";
import { inputCls } from "./ui";

const PAGE_SIZE = 15;

type ModalState =
  | { kind: "create" }
  | { kind: "edit"; service: Service }
  | { kind: "delete"; service: Service }
  | null;

const categoryLabel = (key: string) =>
  SERVICE_CATEGORIES.find((c) => c.key === key)?.label ?? key;

export function ServicesManager({ services }: { services: Service[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(0);
  const [modal, setModal] = useState<ModalState>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter(
      (s) =>
        (category === "all" || s.category === category) &&
        (!q || s.title.toLowerCase().includes(q)),
    );
  }, [services, query, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const close = () => {
    setModal(null);
    setError(null);
  };

  const confirmDelete = () => {
    if (modal?.kind !== "delete") return;
    const id = modal.service.id;
    startTransition(async () => {
      const result = await deleteService(id);
      if (result.ok) close();
      else setError(result.error);
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl">Услуги и цены</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Эти позиции видны в калькуляторе и прайс-листе на сайте.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ kind: "create" })}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong"
        >
          <Plus className="size-4" aria-hidden />
          Добавить услугу
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Поиск по названию</span>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Поиск по названию"
            className={`${inputCls} pl-10`}
          />
        </label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(0);
          }}
          aria-label="Категория"
          className={`${inputCls} w-auto`}
        >
          <option value="all" className="bg-zinc-900">
            Все категории
          </option>
          {SERVICE_CATEGORIES.map((c) => (
            <option key={c.key} value={c.key} className="bg-zinc-900">
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="glass mt-4 overflow-x-auto rounded-3xl">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              {[
                "Название",
                "Категория",
                "I класс",
                "II класс",
                "III класс",
                "Срок",
                "Группа",
                "",
              ].map((h) => (
                <th
                  key={h || "actions"}
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-zinc-500"
                >
                  Ничего не найдено
                </td>
              </tr>
            )}
            {rows.map((s) => (
              <tr key={s.id} className="transition hover:bg-white/[0.03]">
                <th scope="row" className="px-4 py-3.5 font-normal">
                  <span className="flex items-center gap-2 font-medium">
                    {s.title}
                    {s.isPopular && (
                      <Star
                        className="size-3.5 fill-accent text-accent"
                        aria-label="Популярно"
                      />
                    )}
                  </span>
                </th>
                <td className="px-4 py-3.5 text-zinc-400">
                  {categoryLabel(s.category)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                  {formatRub(s.priceClass1)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                  {formatRub(s.priceClass2)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                  {formatRub(s.priceClass3)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-zinc-400">
                  {s.duration}
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-zinc-500">
                  {s.exclusiveGroup ?? "—"}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`Изменить: ${s.title}`}
                      onClick={() => setModal({ kind: "edit", service: s })}
                      className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Удалить: ${s.title}`}
                      onClick={() => setModal({ kind: "delete", service: s })}
                      className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        pageCount={pageCount}
        total={filtered.length}
        onChange={setPage}
      />

      <Modal
        open={modal?.kind === "create" || modal?.kind === "edit"}
        onClose={close}
        title={modal?.kind === "edit" ? "Изменить услугу" : "Добавить услугу"}
        size="lg"
      >
        {modal && modal.kind !== "delete" && (
          <ServiceForm
            key={modal.kind === "edit" ? modal.service.id : "create"}
            initial={modal.kind === "edit" ? modal.service : undefined}
            onSaved={close}
            onCancel={close}
          />
        )}
      </Modal>

      <ConfirmModal
        open={modal?.kind === "delete"}
        title="Удалить услугу?"
        message={
          modal?.kind === "delete"
            ? `«${modal.service.title}» исчезнет из калькулятора и прайс-листа. Старые заявки сохранят название как текст.`
            : ""
        }
        pending={pending}
        error={error}
        onConfirm={confirmDelete}
        onClose={close}
      />
    </div>
  );
}
