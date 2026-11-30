"use client";

import { useMemo, useState, useTransition } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteCase } from "@/app/d-panel/portfolio-actions";
import { CoverImage } from "@/components/ui/CoverImage";
import { categoryLabel, PORTFOLIO_CATEGORIES } from "@/lib/categories";
import { ConfirmModal, Modal } from "./Modal";
import { Pagination } from "./Pagination";
import { PortfolioForm, type CaseValues } from "./PortfolioForm";
import { inputCls } from "./ui";

const PAGE_SIZE = 12;

export interface CaseRow extends CaseValues {
  createdAtLabel: string;
}

type ModalState =
  | { kind: "create" }
  | { kind: "edit"; item: CaseRow }
  | { kind: "delete"; item: CaseRow }
  | null;

export function PortfolioManager({ cases }: { cases: CaseRow[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(0);
  const [modal, setModal] = useState<ModalState>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter(
      (c) =>
        (category === "all" || c.category === category) &&
        (!q ||
          c.carTitle.toLowerCase().includes(q) ||
          c.workSummary.toLowerCase().includes(q)),
    );
  }, [cases, query, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const close = () => {
    setModal(null);
    setError(null);
  };

  const confirmDelete = () => {
    if (modal?.kind !== "delete") return;
    const id = modal.item.id;
    startTransition(async () => {
      const result = await deleteCase(id);
      if (result.ok) close();
      else setError(result.error);
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl">Портфолио</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Выполненные работы на главной и на странице портфолио.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ kind: "create" })}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong"
        >
          <Plus className="size-4" aria-hidden />
          Добавить работу
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Поиск</span>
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
            placeholder="Поиск по автомобилю или работам"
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
          {PORTFOLIO_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug} className="bg-zinc-900">
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="glass mt-4 overflow-x-auto rounded-3xl">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              {[
                "Фото",
                "Автомобиль",
                "Категория",
                "Работы",
                "Материалы",
                "Срок",
                "Добавлено",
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
            {rows.map((c) => (
              <tr key={c.id} className="transition hover:bg-white/[0.03]">
                <td className="px-4 py-3">
                  <div className="relative h-12 w-[72px] overflow-hidden rounded-lg">
                    <CoverImage
                      src={c.imageUrl}
                      alt={c.carTitle}
                      sizes="72px"
                      className="object-cover"
                    />
                  </div>
                </td>
                <th scope="row" className="px-4 py-3 font-medium">
                  {c.carTitle}
                </th>
                <td className="whitespace-nowrap px-4 py-3 text-zinc-400">
                  {categoryLabel(c.category)}
                </td>
                <td
                  className="max-w-xs truncate px-4 py-3 text-zinc-300"
                  title={c.workSummary}
                >
                  {c.workSummary}
                </td>
                <td className="px-4 py-3 text-zinc-400">{c.materials}</td>
                <td className="whitespace-nowrap px-4 py-3 text-zinc-400">
                  {c.duration || "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-zinc-500">
                  {c.createdAtLabel}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`Изменить: ${c.carTitle}`}
                      onClick={() => setModal({ kind: "edit", item: c })}
                      className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Удалить: ${c.carTitle}`}
                      onClick={() => setModal({ kind: "delete", item: c })}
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
        title={modal?.kind === "edit" ? "Изменить работу" : "Добавить работу"}
        size="lg"
      >
        {modal && modal.kind !== "delete" && (
          <PortfolioForm
            key={modal.kind === "edit" ? modal.item.id : "create"}
            initial={modal.kind === "edit" ? modal.item : undefined}
            onSaved={close}
            onCancel={close}
          />
        )}
      </Modal>

      <ConfirmModal
        open={modal?.kind === "delete"}
        title="Удалить работу?"
        message={
          modal?.kind === "delete"
            ? `«${modal.item.carTitle}» исчезнет с сайта вместе с загруженным фото.`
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
