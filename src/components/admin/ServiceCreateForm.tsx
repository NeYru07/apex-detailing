"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { createService } from "@/app/d-panel/service-actions";
import type { FormResult } from "@/lib/admin-forms";
import { SERVICE_CATEGORIES } from "@/lib/service-categories";
import { Field, inputCls } from "./ui";

const initial: FormResult = { status: "idle" };

export function ServiceCreateForm() {
  const [state, formAction, pending] = useActionState(createService, initial);
  const err = state.fieldErrors ?? {};
  const val = state.values ?? {};

  return (
    <form action={formAction} className="glass space-y-4 rounded-2xl p-6">
      <h3 className="font-display text-base">Добавить услугу</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Название" error={err.title}>
          <input
            name="title"
            defaultValue={val.title}
            required
            className={inputCls}
          />
        </Field>
        <Field label="Категория" error={err.category}>
          <select
            name="category"
            defaultValue={val.category ?? SERVICE_CATEGORIES[0].key}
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

      <Field label="Описание" error={err.description}>
        <textarea
          name="description"
          rows={2}
          defaultValue={val.description}
          required
          className={inputCls}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="I класс, ₽" error={err.priceClass1}>
          <input
            name="priceClass1"
            inputMode="numeric"
            defaultValue={val.priceClass1}
            required
            className={inputCls}
          />
        </Field>
        <Field label="II класс, ₽" error={err.priceClass2}>
          <input
            name="priceClass2"
            inputMode="numeric"
            defaultValue={val.priceClass2}
            required
            className={inputCls}
          />
        </Field>
        <Field label="III класс, ₽" error={err.priceClass3}>
          <input
            name="priceClass3"
            inputMode="numeric"
            defaultValue={val.priceClass3}
            required
            className={inputCls}
          />
        </Field>
        <Field label="Срок" error={err.duration}>
          <input
            name="duration"
            defaultValue={val.duration}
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
            defaultValue={val.exclusiveGroup}
            placeholder="film-coverage"
            className={inputCls}
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm text-zinc-300">
          <input
            type="checkbox"
            name="isPopular"
            defaultChecked={val.isPopular === "on"}
            className="size-4 accent-accent"
          />
          Популярно
        </label>
      </div>
      <p className="text-xs text-zinc-500">
        Услуги с одинаковым ключом группы нельзя выбрать одновременно
        (радиокнопки в калькуляторе).
      </p>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          Добавить
        </button>
        {state.status === "success" && (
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
