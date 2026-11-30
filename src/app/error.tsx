"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto grid min-h-dvh max-w-3xl place-items-center px-6 pt-24 text-center">
      <div>
        <h1 className="font-serif text-5xl font-medium leading-[1.02] sm:text-6xl">
          Что-то пошло не так
        </h1>
        <p className="mt-5 text-zinc-400">
          Мы уже знаем о проблеме. Попробуйте обновить страницу.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-zinc-600">
            Код ошибки: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={reset}
          className="btn-shine mt-9 rounded-full bg-linear-to-b from-accent-light via-accent to-accent-strong px-7 py-3.5 text-sm font-semibold text-zinc-950 shadow-glow"
        >
          Попробовать снова
        </button>
      </div>
    </div>
  );
}
