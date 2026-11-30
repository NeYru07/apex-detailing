import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Страница не найдена" };

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-dvh max-w-3xl place-items-center px-6 pt-24 text-center">
      <div>
        <p className="font-display text-sm tracking-[0.3em] text-accent">404</p>
        <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.02] sm:text-7xl">Страница не найдена</h1>
        <p className="mt-5 text-zinc-400">Возможно, адрес изменился или в ссылке опечатка.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="btn-shine rounded-full bg-linear-to-b from-accent-light via-accent to-accent-strong px-7 py-3.5 text-sm font-semibold text-zinc-950 shadow-glow"
          >
            На главную
          </Link>
          <Link href="/services" className="glass rounded-full px-7 py-3.5 text-sm transition hover:bg-white/10">
            Услуги и цены
          </Link>
        </div>
      </div>
    </div>
  );
}