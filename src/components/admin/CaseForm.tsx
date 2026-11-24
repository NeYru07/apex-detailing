"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saveCase } from "@/app/d-panel/portfolio-actions";
import type { FormResult } from "@/lib/admin-forms";
import { PORTFOLIO_CATEGORIES } from "@/lib/categories";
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

export function CaseForm({
  initial,
  onSaved,
}: {
  initial?: CaseValues;
  onSaved?: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormResult, FormData>(
    async (prev, formData) => {
      const result = await saveCase(prev, formData);
      if (result.status === "success") onSaved?.();
      return result;
    },
    { status: "idle" },
  );

  const err = state.fieldErrors ?? {};
  // при ошибке показываем то, что ввёл пользователь, иначе исходные значения
  const v = (key: Exclude<keyof CaseValues, "id">, fallback = "") =>
    state.values?.[key] ?? initial?.[key] ?? fallback;

  return (
    <form action={formAction} className="glass space-y-4 rounded-2xl p-6">
      {initial ? (
        <input type="hidden" name="id" value={initial.id} />
      ) : (
        <h3 className="font-display text-base">Добавить работу</h3>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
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
      </div>

      <Field label="Выполненные работы" error={err.workSummary}>
        <textarea
          name="workSummary"
          rows={2}
          defaultValue={v("workSummary")}
          required
          className={inputCls}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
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
        <Field label="Фото (путь в public)" error={err.imageUrl}>
          <input
            name="imageUrl"
            defaultValue={v("imageUrl")}
            placeholder="/portfolio/bmw-m4-g82.jpg"
            className={inputCls}
          />
        </Field>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          {initial ? "Сохранить" : "Добавить"}
        </button>
        {state.status === "success" && !initial && (
          <span className="text-sm text-accent">{state.message}</span>
        )}
        {state.status === "error" && (
          <span role="alert" className="text-sm text-red-400">
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
