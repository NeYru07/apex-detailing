"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saveCase } from "@/app/d-panel/portfolio-actions";
import type { FormResult } from "@/lib/admin-forms";
import { PORTFOLIO_CATEGORIES } from "@/lib/categories";
import { PhotoDropzone } from "./PhotoDropzone";
import { Field, inputCls } from "./ui";

export interface CaseValues {
  id: string;
  carTitle: string;
  category: string;
  workSummary: string;
  materials: string;
  duration: string;
  imageUrl: string;
}

export function PortfolioForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: CaseValues;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormResult, FormData>(
    async (prev, formData) => {
      const result = await saveCase(prev, formData);
      if (result.status === "success") onSaved();
      return result;
    },
    { status: "idle" },
  );

  const err = state.fieldErrors ?? {};
  const v = (key: Exclude<keyof CaseValues, "id">, fallback = "") =>
    state.values?.[key] ?? initial?.[key] ?? fallback;

  return (
    <form action={formAction} className="grid gap-6 md:grid-cols-[1fr_280px]">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="space-y-4">
        <Field label="Автомобиль" error={err.carTitle}>
          <input
            name="carTitle"
            defaultValue={v("carTitle")}
            required
            className={inputCls}
          />
        </Field>
        <Field label="Категория" error={err.category}>
          <select
            name="category"
            defaultValue={v("category", PORTFOLIO_CATEGORIES[0].slug)}
            className={inputCls}
          >
            {PORTFOLIO_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug} className="bg-zinc-900">
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Выполненные работы" error={err.workSummary}>
          <textarea
            name="workSummary"
            rows={3}
            defaultValue={v("workSummary")}
            required
            className={inputCls}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Материалы" error={err.materials}>
            <input
              name="materials"
              defaultValue={v("materials")}
              required
              className={inputCls}
            />
          </Field>
          <Field label="Срок (необязательно)" error={err.duration}>
            <input
              name="duration"
              defaultValue={v("duration")}
              placeholder="3 дня"
              className={inputCls}
            />
          </Field>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-xs text-zinc-400">Фото</p>
        <PhotoDropzone
          name="imageUrl"
          initial={v("imageUrl")}
          error={err.imageUrl}
        />
      </div>

      <div className="flex items-center justify-between gap-3 md:col-span-2">
        {state.status === "error" ? (
          <p role="alert" className="text-sm text-red-400">
            {state.message}
          </p>
        ) : (
          <span />
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl px-5 py-2.5 text-sm text-zinc-300 transition hover:bg-white/10"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong disabled:opacity-60"
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            {initial ? "Сохранить" : "Добавить"}
          </button>
        </div>
      </div>
    </form>
  );
}
