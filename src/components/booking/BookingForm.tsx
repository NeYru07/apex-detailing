"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createBooking, type BookingState } from "@/app/actions/booking";
import { CAR_CLASS_LABEL, formatRub } from "@/lib/pricing";
import type { BookingPrefill } from "./BookingProvider";
import { SITE } from "@/lib/site";
import { PhoneInput } from "./PhoneInput";

const initialState: BookingState = { status: "idle" };

const inputCls =
  "w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm placeholder:text-zinc-500 " +
  "outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20";

export function BookingForm({
  prefill = {},
  onDone,
}: {
  prefill?: BookingPrefill;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createBooking,
    initialState,
  );
  const {
    carClass = 1,
    serviceIds = [],
    serviceTitles = [],
    estimatedPrice,
    topic,
  } = prefill;

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle2 className="size-14 text-accent" />
        <h3 className="font-display text-xl">Заявка принята</h3>
        <p className="text-sm text-zinc-400">
          Мы перезвоним в рабочее время и подберём удобный слот.
        </p>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="mt-2 rounded-xl bg-white/10 px-6 py-2.5 text-sm transition hover:bg-white/15"
          >
            Закрыть
          </button>
        )}
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {serviceIds.length > 0 && (
        <div className="rounded-2xl border border-accent/20 bg-accent/5 p-4 text-sm">
          <p className="text-zinc-400">{CAR_CLASS_LABEL[carClass]}</p>
          <p className="mt-1">{serviceTitles.join(" · ")}</p>
          {estimatedPrice != null && (
            <p className="mt-2 font-display text-lg text-accent">
              ≈ {formatRub(estimatedPrice)}
            </p>
          )}
        </div>
      )}

      {/* Цену не передаём: сервер считает сам */}
      <input type="hidden" name="carClass" value={carClass} />
      {serviceIds.map((id) => (
        <input key={id} type="hidden" name="serviceIds" value={id} />
      ))}
      {topic && <input type="hidden" name="topic" value={topic} />}

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <Field label="Имя" error={state.fieldErrors?.customerName}>
        <input
          name="customerName"
          autoComplete="name"
          placeholder="Алексей"
          required
          className={inputCls}
          defaultValue={state.values?.customerName}
        />
      </Field>
      <Field label="Телефон" error={state.fieldErrors?.phone}>
        <PhoneInput name="phone" required className={inputCls} />
      </Field>
      <Field label="Автомобиль" error={state.fieldErrors?.carModel}>
        <input
          name="carModel"
          placeholder="BMW M5 Competition"
          required
          className={inputCls}
          defaultValue={state.values?.carModel}
        />
      </Field>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-sm text-red-400">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-shine mt-1 flex items-center justify-center gap-2 rounded-xl bg-linear-to-b from-accent to-accent-strong px-6 py-3.5 text-sm font-semibold text-zinc-950 transition disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Отправляем…" : "Отправить заявку"}
      </button>
      <p className="text-center text-xs text-zinc-500">
        {SITE.demo.enabled
          ? "Демо-сайт: не вводите реальные персональные данные."
          : "Нажимая кнопку, вы соглашаетесь на обработку персональных данных."}
      </p>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-zinc-400">{label}</span>
      {children}
      {error && (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      )}
    </label>
  );
}
