"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";

export interface WorkSlide {
  id: string;
  carTitle: string;
  categoryLabel: string;
  workSummary: string;
  imageUrl: string;
  href: string;
}

const arrowCls =
  "glass grid size-11 place-items-center rounded-full transition hover:bg-white/10 " +
  "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

export function WorksSlider({ slides }: { slides: WorkSlide[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);

    const thumb = thumbRef.current;
    if (thumb) {
      const visible = max > 0 ? el.clientWidth / el.scrollWidth : 1;
      const progress = max > 0 ? el.scrollLeft / max : 0;
      thumb.style.width = `${visible * 100}%`;
      thumb.style.transform = `translateX(${progress * (1 / visible - 1) * 100}%)`;
    }
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [update]);

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div
      role="region"
      aria-roledescription="карусель"
      aria-label="Свежие работы"
    >
      <ul
        ref={trackRef}
        className="-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-2 [scroll-padding-inline:1.5rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s) => (
          <li
            key={s.id}
            className="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
          >
            <Link
              href={s.href}
              className="group relative block aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-zinc-900"
            >
              <CoverImage
                src={s.imageUrl}
                alt={`${s.carTitle}: ${s.categoryLabel}`}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 82vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <span className="glass rounded-full px-3 py-1 text-[11px] text-zinc-200">
                  {s.categoryLabel}
                </span>
                <h3 className="mt-3 font-display text-lg">{s.carTitle}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-400">
                  {s.workSummary}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center gap-6">
        <div
          aria-hidden
          className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10"
        >
          <div
            ref={thumbRef}
            className="absolute inset-y-0 left-0 w-full rounded-full bg-accent"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Предыдущие работы"
            disabled={!canPrev}
            onClick={() => scrollByCard(-1)}
            className={arrowCls}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Следующие работы"
            disabled={!canNext}
            onClick={() => scrollByCard(1)}
            className={arrowCls}
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
