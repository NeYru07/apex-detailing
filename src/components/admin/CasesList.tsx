"use client";

import { useState, useTransition } from "react";
import { deleteCase } from "@/app/d-panel/portfolio-actions";
import { CoverImage } from "@/components/ui/CoverImage";
import { CaseForm, type CaseValues } from "./CaseForm";
import { ConfirmButton } from "./ui";

export interface CaseRow extends CaseValues {
  categoryLabel: string;
}

export function CasesList({ cases }: { cases: CaseRow[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (cases.length === 0) {
    return (
      <p className="glass rounded-2xl p-6 text-sm text-zinc-400">
        Работ пока нет.
      </p>
    );
  }

  return (
    <div>
      <ul className="grid gap-3 md:grid-cols-2">
        {cases.map((c) => (
          <li key={c.id} className={editingId === c.id ? "md:col-span-2" : ""}>
            <div className="glass flex items-center gap-4 rounded-2xl p-3 pr-4">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                <CoverImage
                  src={c.imageUrl}
                  alt={c.carTitle}
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{c.carTitle}</p>
                <p className="text-xs text-zinc-500">{c.categoryLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(editingId === c.id ? null : c.id)}
                className="rounded-lg px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10"
              >
                {editingId === c.id ? "Отмена" : "Изменить"}
              </button>
              <ConfirmButton
                disabled={pending}
                onConfirm={() =>
                  startTransition(async () => {
                    setError(null);
                    const r = await deleteCase(c.id);
                    if (!r.ok) setError(r.error);
                  })
                }
              >
                Удалить
              </ConfirmButton>
            </div>

            {editingId === c.id && (
              <div className="mt-3">
                <CaseForm initial={c} onSaved={() => setEditingId(null)} />
              </div>
            )}
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
