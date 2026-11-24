"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Car, CarFront, Check, Clock, RotateCcw, Truck } from "lucide-react";
import type { Service } from "@/generated/prisma/client";
import { useBooking } from "@/components/booking/BookingProvider";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { formatDays, sumDurations } from "@/lib/duration";
import {
  CAR_CLASS_LABEL,
  formatRub,
  priceForClass,
  totalPrice,
  type CarClass,
} from "@/lib/pricing";
import { groupByCategory, splitByExclusivity } from "@/lib/service-categories";

const CLASSES = [
  { value: 1, icon: Car, title: "I класс", hint: "Седаны, хэтчбеки" },
  {
    value: 2,
    icon: CarFront,
    title: "II класс",
    hint: "Кроссоверы, универсалы",
  },
  { value: 3, icon: Truck, title: "III класс", hint: "Внедорожники, минивэны" },
] as const satisfies readonly {
  value: CarClass;
  icon: unknown;
  title: string;
  hint: string;
}[];

export function Calculator({ services }: { services: Service[] }) {
  const { openBooking } = useBooking();
  const [carClass, setCarClass] = useState<CarClass>(1);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const groups = useMemo(() => groupByCategory(services), [services]);
  const chosen = useMemo(
    () => services.filter((s) => selected.has(s.id)),
    [services, selected],
  );
  const total = totalPrice(chosen, carClass);
  const days = sumDurations(chosen.map((s) => s.duration));
  const daysText = days ? `≈ ${formatDays(days)}` : "по договорённости";

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  /** Выбор одного варианта в категории: снимает остальные, id = null сбрасывает группу */
  const selectExclusive = (groupKey: string, id: string | null) =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const s of services)
        if (s.exclusiveGroup === groupKey) next.delete(s.id);
      if (id) next.add(id);
      return next;
    });

  const option = (
    s: Service,
    kind: "radio" | "checkbox",
    name: string | undefined,
    onChange: () => void,
  ) => (
    <OptionCard
      key={s.id}
      kind={kind}
      name={name}
      checked={selected.has(s.id)}
      onChange={onChange}
      title={s.title}
      description={s.description}
      popular={s.isPopular}
      price={priceForClass(s, carClass)}
      duration={s.duration}
    />
  );

  const book = () =>
    openBooking({
      carClass,
      serviceIds: chosen.map((s) => s.id),
      serviceTitles: chosen.map((s) => s.title),
      estimatedPrice: total,
    });

  const summary = (
    <Summary
      chosen={chosen}
      carClass={carClass}
      total={total}
      daysText={daysText}
      onBook={book}
      onReset={() => setSelected(new Set())}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="space-y-10">
        {/* Класс автомобиля */}
        <fieldset>
          <legend className="mb-3 text-sm text-zinc-400">
            1. Класс автомобиля
          </legend>
          <div className="glass grid grid-cols-3 gap-1 rounded-2xl p-1.5">
            {CLASSES.map(({ value, icon: Icon, title, hint }) => {
              const active = value === carClass;
              return (
                <label
                  key={value}
                  className="relative cursor-pointer rounded-xl px-2 py-3.5 text-center has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent"
                >
                  <input
                    type="radio"
                    name="carClass"
                    checked={active}
                    onChange={() => setCarClass(value)}
                    className="sr-only"
                  />
                  {active && (
                    <motion.span
                      layoutId="class-pill"
                      className="absolute inset-0 rounded-xl bg-accent/15 ring-1 ring-accent/40"
                      transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.5,
                      }}
                    />
                  )}
                  <span className="relative flex flex-col items-center gap-1.5">
                    <Icon
                      className={`size-6 transition-colors ${active ? "text-accent" : "text-zinc-400"}`}
                    />
                    <span className="text-sm font-medium">{title}</span>
                    <span className="hidden text-xs text-zinc-400 sm:block">
                      {hint}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Услуги */}
        <div>
          <p className="mb-3 text-sm text-zinc-400">2. Услуги и зоны оклейки</p>
          <div className="space-y-8">
            {groups.map((group) => {
              const { exclusive, standalone } = splitByExclusivity(group.items);

              return (
                <section key={group.key} aria-label={group.label}>
                  <h3 className="mb-3 font-display text-sm tracking-wide">
                    {group.label}
                    <span className="ml-3 text-xs font-normal text-zinc-500">
                      {group.hint}
                    </span>
                  </h3>

                  <div className="space-y-5">
                    {exclusive.map((sub) => {
                      const hasPick = sub.items.some((s) => selected.has(s.id));
                      return (
                        <div
                          key={sub.key}
                          role="radiogroup"
                          aria-label={`${group.label}: выберите один вариант`}
                          className="grid gap-3"
                        >
                          <p className="text-xs text-zinc-500">
                            Выберите один вариант
                          </p>
                          <OptionCard
                            kind="radio"
                            name={`group-${sub.key}`}
                            checked={!hasPick}
                            onChange={() => selectExclusive(sub.key, null)}
                            title="Не требуется"
                            muted
                          />
                          {sub.items.map((s) =>
                            option(s, "radio", `group-${sub.key}`, () =>
                              selectExclusive(sub.key, s.id),
                            ),
                          )}
                        </div>
                      );
                    })}

                    {standalone.length > 0 && (
                      <div className="grid gap-3">
                        {standalone.map((s) =>
                          option(s, "checkbox", undefined, () => toggle(s.id)),
                        )}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>

      {/* Десктоп: липкая панель итога */}
      <aside className="hidden lg:sticky lg:top-28 lg:block">{summary}</aside>

      {/* Мобильный: плавающая плашка */}
      <AnimatePresence>
        {chosen.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
            className="glass fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-4 rounded-2xl p-3 pl-5 lg:hidden"
          >
            <div>
              <p className="text-xs text-zinc-400">
                Выбрано: {chosen.length} · {daysText}
              </p>
              <p className="font-display text-lg text-accent">
                ≈ <AnimatedNumber value={total} format={formatRub} />
              </p>
            </div>
            <button
              type="button"
              onClick={book}
              className="btn-shine rounded-xl bg-linear-to-b from-accent to-accent-strong px-5 py-3 text-sm font-semibold text-zinc-950"
            >
              Записаться
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Summary({
  chosen,
  carClass,
  total,
  daysText,
  onBook,
  onReset,
}: {
  chosen: Service[];
  carClass: CarClass;
  total: number;
  daysText: string;
  onBook: () => void;
  onReset: () => void;
}) {
  const empty = chosen.length === 0;

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-7">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent/15 blur-3xl"
      />
      <div className="relative">
        <h3 className="font-display text-lg">Ваш расчёт</h3>
        <p className="mt-1 text-xs text-zinc-400">
          {CAR_CLASS_LABEL[carClass]}
        </p>

        <ul className="mt-5 min-h-16 space-y-2 text-sm" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {empty ? (
              <motion.li
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-zinc-500"
              >
                Отметьте услуги слева, и здесь появится стоимость.
              </motion.li>
            ) : (
              chosen.map((s) => (
                <motion.li
                  key={s.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  className="flex justify-between gap-4"
                >
                  <span className="text-zinc-300">{s.title}</span>
                  <span className="shrink-0 tabular-nums text-zinc-400">
                    {formatRub(priceForClass(s, carClass))}
                  </span>
                </motion.li>
              ))
            )}
          </AnimatePresence>
        </ul>

        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
            Итого
          </p>
          <p className="mt-1 font-display text-4xl text-accent">
            <AnimatedNumber value={total} format={formatRub} />
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
            <Clock className="size-4 text-accent" />
            {empty ? "Срок появится после выбора" : daysText}
          </p>
        </div>

        <button
          type="button"
          onClick={onBook}
          disabled={empty}
          className="btn-shine mt-7 w-full rounded-xl bg-linear-to-b from-accent to-accent-strong px-6 py-3.5 text-sm font-semibold text-zinc-950 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Записаться на расчёт
        </button>

        <div className="mt-4 flex items-start justify-between gap-4">
          <p className="text-xs leading-relaxed text-zinc-500">
            Предварительная стоимость. Точную назовём после осмотра автомобиля.
          </p>
          {!empty && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex shrink-0 items-center gap-1 text-xs text-zinc-400 transition hover:text-accent"
            >
              <RotateCcw className="size-3" />
              Сбросить
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function OptionCard({
  kind,
  name,
  checked,
  onChange,
  title,
  description,
  popular,
  price,
  duration,
  muted,
}: {
  kind: "checkbox" | "radio";
  name?: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description?: string;
  popular?: boolean;
  price?: number;
  duration?: string;
  muted?: boolean;
}) {
  return (
    <label className="glass group flex cursor-pointer gap-4 rounded-2xl p-5 transition hover:bg-white/5 has-[:checked]:border-accent/50 has-[:checked]:bg-accent/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
      <input
        type={kind}
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />

      {kind === "radio" ? (
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-white/20 transition group-has-[:checked]:border-accent">
          <span className="size-3 scale-0 rounded-full bg-accent transition group-has-[:checked]:scale-100" />
        </span>
      ) : (
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border border-white/20 transition group-has-[:checked]:border-accent group-has-[:checked]:bg-accent">
          <Check className="size-4 text-zinc-950 opacity-0 transition group-has-[:checked]:opacity-100" />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className={muted ? "text-zinc-400" : "font-medium"}>
            {title}
          </span>
          {popular && (
            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-medium text-accent">
              Популярно
            </span>
          )}
        </span>
        {description && (
          <span className="mt-1 block text-sm text-zinc-400">
            {description}
          </span>
        )}
      </span>

      {price != null && (
        <span className="shrink-0 text-right">
          <span className="block font-display text-sm tabular-nums">
            {formatRub(price)}
          </span>
          {duration && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-500">
              <Clock className="size-3" />
              {duration}
            </span>
          )}
        </span>
      )}
    </label>
  );
}
