"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Loader2, Palette } from "lucide-react";
import { useBooking } from "@/components/booking/BookingProvider";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import {
  FINISHES,
  SWATCHES,
  VIEWS,
  type FinishId,
  type ViewId,
} from "./studio-config";

const CarScene = dynamic(() => import("./CarScene"), { ssr: false });

export function ColorStudio() {
  const { openBooking } = useBooking();
  const wrapRef = useRef<HTMLDivElement>(null);
  const near = useInView(wrapRef, {
    once: true,
    margin: "400px 0px 400px 0px",
  }); // подгрузка заранее
  const visible = useInView(wrapRef); // рендерим только пока блок на экране

  const [selected, setSelected] = useState<{ name: string; hex: string }>({
    ...SWATCHES[4],
  });
  const [finish, setFinish] = useState<FinishId>("gloss");
  const [view, setView] = useState<{ id: ViewId; nonce: number }>({
    id: "hero",
    nonce: 0,
  });
  const [touched, setTouched] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  const onReady = useCallback(() => setReady(true), []);
  const onProgress = useCallback((p: number) => setProgress(p), []);
  const onUserControl = useCallback(() => setTouched(true), []);

  const finishLabel =
    FINISHES.find((f) => f.id === finish)?.label.toLowerCase() ?? "";

  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!near || ready) return;
    const id = setTimeout(() => setTimedOut(true), 25000);
    return () => clearTimeout(id);
  }, [near, ready]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
      {" "}
      {/* Сцена */}
      <div
        ref={wrapRef}
        className="glass relative h-[340px] min-w-0 overflow-hidden rounded-3xl sm:h-[420px] lg:h-auto lg:min-h-[560px]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_62%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_70%)]"
        />

        <SceneErrorBoundary fallback={<SceneFallback />}>
          {near && (
            <CarScene
              color={selected.hex}
              finish={finish}
              view={view.id}
              viewNonce={view.nonce}
              active={visible}
              autoRotate={!touched}
              onReady={onReady}
              onProgress={onProgress}
              onUserControl={onUserControl}
            />
          )}
        </SceneErrorBoundary>

        {near && !ready && !timedOut && (
          <div className="absolute inset-0 grid place-items-center">
            <p className="flex items-center gap-3 text-sm text-zinc-400">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Загрузка модели {Math.round(progress)}%
            </p>
          </div>
        )}
        {near && !ready && timedOut && <SceneFallback />}

        <div className="glass absolute bottom-4 left-1/2 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none]">
          {" "}
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view.id === v.id}
              onClick={() => {
                setTouched(true);
                setView((prev) => ({ id: v.id, nonce: prev.nonce + 1 }));
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition sm:px-4 sm:text-sm ${
                view.id === v.id
                  ? "bg-accent/15 text-white ring-1 ring-accent/40"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
      {/* Панель */}
      <aside className="glass flex min-w-0 flex-col gap-8 rounded-3xl p-7">
        {" "}
        <div>
          <h3 className="font-display text-base">Цвет плёнки</h3>
          <p className="mt-1 text-sm text-zinc-400">{selected.name}</p>
          <div
            className="mt-4 grid grid-cols-5 gap-3"
            role="group"
            aria-label="Палитра"
          >
            {SWATCHES.map((s) => (
              <button
                key={s.hex}
                type="button"
                title={s.name}
                aria-label={s.name}
                aria-pressed={selected.hex === s.hex}
                onClick={() => setSelected({ name: s.name, hex: s.hex })}
                style={{ backgroundColor: s.hex }}
                className={`aspect-square rounded-full ring-offset-2 ring-offset-zinc-900 transition hover:scale-110 ${
                  selected.hex === s.hex
                    ? "ring-2 ring-accent"
                    : "ring-1 ring-white/15"
                }`}
              />
            ))}
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-zinc-300">
            <span className="relative grid size-9 place-items-center overflow-hidden rounded-full ring-1 ring-white/15">
              <Palette className="size-4 text-zinc-300" aria-hidden />
              <input
                type="color"
                value={selected.hex}
                onChange={(e) =>
                  setSelected({ name: "Свой цвет", hex: e.target.value })
                }
                aria-label="Выбрать свой цвет"
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </span>
            Свой цвет{" "}
            <span className="font-mono text-xs uppercase text-zinc-500">
              {selected.hex}
            </span>
          </label>
        </div>
        <div>
          <h3 className="font-display text-base">Отделка</h3>
          <div
            className="glass mt-4 grid grid-cols-3 gap-1 rounded-2xl p-1.5"
            role="radiogroup"
            aria-label="Отделка плёнки"
          >
            {FINISHES.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={finish === f.id}
                onClick={() => setFinish(f.id)}
                className={`rounded-xl px-3 py-2.5 text-sm transition ${
                  finish === f.id
                    ? "bg-accent/15 text-white ring-1 ring-accent/40"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-auto">
          <button
            type="button"
            onClick={() =>
              openBooking({
                topic: `Смена цвета: ${selected.name} (${selected.hex}), ${finishLabel}`,
              })
            }
            className="btn-shine w-full rounded-xl bg-linear-to-b from-accent-light via-accent to-accent-strong px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-glow transition active:scale-[0.98]"
          >
            Хочу такой цвет
          </button>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Визуализация приблизительная: реальный оттенок зависит от плёнки,
            освещения и кузова.
          </p>
        </div>
      </aside>
    </div>
  );
}

function SceneFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center p-8 text-center text-sm text-zinc-400">
      <div>
        <p>3D-просмотр сейчас недоступен.</p>
        {process.env.NODE_ENV === "development" && (
          <p className="mt-2 text-xs text-zinc-500">
            Проверьте, что файл <code>public/models/bmw_m4.glb</code> существует
            и браузер поддерживает WebGL.
          </p>
        )}
      </div>
    </div>
  );
}
