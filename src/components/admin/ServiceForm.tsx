"use client";

import { useActionState, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { deleteService, updateService } from "@/app/d-panel/service-actions";
import type { Service } from "@/generated/prisma/client";
import type { FormResult } from "@/lib/admin-forms";
import { SERVICE_CATEGORIES } from "@/lib/service-categories";
import { ConfirmButton, Field, inputCls } from "./ui";

const initial: FormResult = { status: "idle" };

export function ServiceForm({ service }: { service: Service }) {
  const [state, formAction, pending] = useActionState(updateService, initial);
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [v, setV] = useState({
    description: service.description,
    priceClass1: String(service.priceClass1),
    priceClass2: String(service.priceClass2),
    priceClass3: String(service.priceClass3),
    duration: service.duration,
    isPopular: service.isPopular,
  });
  const bind = (key: Exclude<keyof typeof v, "isPopular">) => ({
    name: key,
    value: v[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setV((s) => ({ ...s, [key]: e.target.value })),
  });
  const err = state.fieldErrors ?? {};
  const category = SERVICE_CATEGORIES.find(
    (c) => c.key === service.category,
  )?.label;

  return (
    <form action={formAction} className="glass space-y-4 rounded-2xl p-5">
      <input type="hidden" name="id" value={service.id} />

      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium">{service.title}</h3>
          <p className="text-xs text-zinc-500">{category}</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
          <input
            type="checkbox"
            name="isPopular"
            checked={v.isPopular}
            onChange={(e) =>
              setV((s) => ({ ...s, isPopular: e.target.checked }))
            }
            className="size-4 accent-cyan-400"
          />
          Популярно
        </label>
      </header>

      <Field label="Описание" error={err.description}>
        <textarea rows={2} {...bind("description")} className={inputCls} />
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <Field label="I класс, ₽" error={err.priceClass1}>
          <input
            inputMode="numeric"
            {...bind("priceClass1")}
            className={inputCls}
          />
        </Field>
        <Field label="II класс, ₽" error={err.priceClass2}>
          <input
            inputMode="numeric"
            {...bind("priceClass2")}
            className={inputCls}
          />
        </Field>
        <Field label="III класс, ₽" error={err.priceClass3}>
          <input
            inputMode="numeric"
            {...bind("priceClass3")}
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="Срок" error={err.duration}>
        <input {...bind("duration")} className={inputCls} />
      </Field>

      <footer className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong disabled:opacity-60"
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            Сохранить
          </button>
          {state.status === "success" && (
            <span className="text-xs text-accent">{state.message}</span>
          )}
          {state.status === "error" && (
            <span role="alert" className="text-xs text-red-400">
              {state.message}
            </span>
          )}
        </div>

        <div className="text-right">
          <ConfirmButton
            disabled={deleting}
            onConfirm={() =>
              startDelete(async () => {
                setDeleteError(null);
                const r = await deleteService(service.id);
                if (!r.ok) setDeleteError(r.error);
              })
            }
          >
            Удалить
          </ConfirmButton>
          {deleteError && (
            <p role="alert" className="text-xs text-red-400">
              {deleteError}
            </p>
          )}
        </div>
      </footer>
    </form>
  );
}
