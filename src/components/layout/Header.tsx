"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import { BookingButton } from "@/components/booking/BookingButton";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/services", label: "Услуги и цены" },
  { href: "/portfolio", label: "Портфолио" },
  { href: "/contacts", label: "Контакты" },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  // меню «открыто для пути»: при переходе на другую страницу закрывается само
  const [openFor, setOpenFor] = useState<string | null>(null);
  const menuOpen = openFor === pathname;

  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenFor(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const activeHref = NAV.find((n) => isActive(pathname, n.href))?.href ?? null;
  const highlighted = hovered ?? activeHref;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
      <div
        className={`glass relative mx-auto flex items-center justify-between rounded-full transition-[max-width,padding] duration-500 ease-out ${
          scrolled ? "max-w-5xl py-2 pl-5 pr-2" : "max-w-7xl py-3 pl-6 pr-3"
        }`}
      >
        {/* затемнение под стеклом при прокрутке */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 rounded-[inherit] bg-zinc-950/50 transition-opacity duration-500 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        />
        <motion.div
          aria-hidden
          style={{ scaleX: scrollYProgress }}
          className="absolute inset-x-8 bottom-0 h-px origin-left bg-linear-to-r from-accent-light to-accent-strong"
        />

        <Link
          href="/"
          className="relative flex items-center gap-2.5"
          aria-label="APEX DETAILING, на главную"
        >
          <svg viewBox="0 0 24 24" className="size-6 text-accent" aria-hidden>
            <path d="M12 3 3 20h4l5-10 5 10h4L12 3Z" fill="currentColor" />
          </svg>
          <span className="font-display text-sm tracking-[0.2em] sm:text-base">
            APEX<span className="text-zinc-400"> DETAILING</span>
          </span>
        </Link>

        <nav
          aria-label="Основная навигация"
          onMouseLeave={() => setHovered(null)}
          className="relative hidden items-center gap-1 md:flex"
        >
          {NAV.map((item) => {
            const active = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHovered(item.href)}
                onFocus={() => setHovered(item.href)}
                onBlur={() => setHovered(null)}
                className="relative rounded-full px-4 py-2 text-sm"
              >
                {highlighted === item.href && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/10 ring-1 ring-white/10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span
                  className={`relative transition-colors ${active ? "text-white" : "text-zinc-400"}`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="relative flex items-center gap-2">
          <BookingButton
            prefill={{ topic: "Консультация" }}
            className="btn-shine hidden rounded-full bg-linear-to-b from-accent to-accent-strong px-5 py-2.5 text-sm font-semibold text-zinc-950 active:scale-95 shadow-glow transition hover:shadow-glow-lg sm:inline-flex"
          >
            Записаться
          </BookingButton>
          <button
            type="button"
            onClick={() => setOpenFor(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            className="grid size-10 place-items-center rounded-full text-zinc-200 transition hover:bg-white/10 md:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass mx-auto mt-2 max-w-7xl rounded-3xl p-3 md:hidden"
          >
            <nav aria-label="Мобильная навигация" className="flex flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenFor(null)}
                  aria-current={item.href === activeHref ? "page" : undefined}
                  className={`rounded-2xl px-4 py-3.5 text-base transition ${
                    item.href === activeHref
                      ? "bg-white/10 text-white"
                      : "text-zinc-300 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <BookingButton
              prefill={{ topic: "Консультация" }}
              onClick={() => setOpenFor(null)}
              className="btn-shine mt-2 w-full rounded-2xl bg-linear-to-b from-accent to-accent-strong px-5 py-3.5 text-sm font-semibold text-zinc-950"
            >
              Записаться
            </BookingButton>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
