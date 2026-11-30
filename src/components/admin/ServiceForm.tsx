"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { createService, updateService } from "@/app/d-panel/service-actions";
import type { Service } from "@/generated/prisma/client";
import type { FormResult } from "@/lib/admin-forms";
import { SERVICE_CATEGORIES } from "@/lib/service-categories";
import { Field, inputCls } from "./ui";

export function ServiceForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Service;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const action = initial ? updateService : createService;
  const [state, formAction, pending] = useActionState<FormResult, FormData>(
    async (prev, formData) => {
      const result = await action(prev, formData);
      if (result.status === "success") onSaved();
      return result;
    },
    { status: "idle" },
  );

  const err = state.fieldErrors ?? {};
  // после ошибки сервер возвращает введённое, иначе показываем исходные значения
  const v = (key: string, fallback: string) => state.values?.[key] ?? fallback;
  const popular = state.values
    ? state.values.isPopular === "on"
    : (initial?.isPopular ?? false);

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Название" error={err.title}>
          <input
            name="title"
            defaultValue={v("title", initial?.title ?? "")}
            readOnly={!!initial}
            required
            className={`${inputCls} ${initial ? "cursor-not-allowed opacity-60" : ""}`}
          />
        </Field>
        <Field label="Категория" error={err.category}>
          <select
            name="category"
            defaultValue={v(
              "category",
              initial?.category ?? SERVICE_CATEGORIES[0].key,
            )}
            className={inputCls}
          >
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key} className="bg-zinc-900">
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {initial && (
        <p className="-mt-2 text-xs text-zinc-500">
          Название не меняется: по нему главная находит услуги для комплексов.
        </p>
      )}

      <Field label="Описание" error={err.description}>
        <textarea
          name="description"
          rows={2}
          defaultValue={v("description", initial?.description ?? "")}
          required
          className={inputCls}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="I класс, ₽" error={err.priceClass1}>
          <input
            name="priceClass1"
            inputMode="numeric"
            defaultValue={v("priceClass1", String(initial?.priceClass1 ?? ""))}
            required
            className={inputCls}
          />
        </Field>
        <Field label="II класс, ₽" error={err.priceClass2}>
          <input
            name="priceClass2"
            inputMode="numeric"
            defaultValue={v("priceClass2", String(initial?.priceClass2 ?? ""))}
            required
            className={inputCls}
          />
        </Field>
        <Field label="III класс, ₽" error={err.priceClass3}>
          <input
            name="priceClass3"
            inputMode="numeric"
            defaultValue={v("priceClass3", String(initial?.priceClass3 ?? ""))}
            required
            className={inputCls}
          />
        </Field>
        <Field label="Срок" error={err.duration}>
          <input
            name="duration"
            defaultValue={v("duration", initial?.duration ?? "")}
            placeholder="2–3 дня"
            required
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-2">
        <Field
          label="Группа взаимоисключения (необязательно)"
          error={err.exclusiveGroup}
        >
          <input
            name="exclusiveGroup"
            defaultValue={v("exclusiveGroup", initial?.exclusiveGroup ?? "")}
            placeholder="film-coverage"
            className={inputCls}
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm text-zinc-300">
          <input
            type="checkbox"
            name="isPopular"
            defaultChecked={popular}
            className="size-4 accent-accent"
          />
          Популярно
        </label>
      </div>
      <p className="text-xs text-zinc-500">
        Услуги с одинаковым ключом группы нельзя выбрать одновременно
        (радиокнопки в калькуляторе).
      </p>

      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-400">
          {state.message}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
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
    </form>
  );
}
