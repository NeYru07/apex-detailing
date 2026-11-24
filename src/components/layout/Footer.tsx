import Link from "next/link";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-white/10 py-12 text-sm text-zinc-500">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-[1fr_auto_auto]">
        <div>
          <p className="font-display tracking-[0.2em] text-zinc-300">
            APEX<span className="text-zinc-500"> DETAILING</span>
          </p>
          <p className="mt-3 max-w-xs">
            Оклейка, детейлинг-мойка, полировка, керамика и шумоизоляция в
            охраняемом боксе.
          </p>
        </div>

        <nav aria-label="Навигация в футере" className="flex flex-col gap-2">
          <Link href="/services" className="transition hover:text-accent">
            Услуги и цены
          </Link>
          <Link href="/portfolio" className="transition hover:text-accent">
            Портфолио
          </Link>
          <Link href="/contacts" className="transition hover:text-accent">
            Контакты
          </Link>
        </nav>

        <address className="flex flex-col gap-2 not-italic">
          <a
            href={`tel:${SITE.phone.href}`}
            className="text-zinc-300 transition hover:text-accent"
          >
            {SITE.phone.display}
          </a>
          <span>
            {SITE.address.city}, {SITE.address.street}
          </span>
        </address>
      </div>

      <p className="mx-auto mt-10 max-w-7xl px-6 text-xs">
        © {new Date().getFullYear()} {SITE.name}. Все права защищены.
        {SITE.demo.enabled && (
          <span className="ml-2 text-zinc-400">{SITE.demo.note}</span>
        )}
      </p>
    </footer>
  );
}
