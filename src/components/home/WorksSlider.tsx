"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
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
  const swiperRef = useRef<SwiperType | null>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  /** Состояние кнопок и индикатор прогресса: из актуального состояния Swiper */
  const sync = (s: SwiperType) => {
    setAtStart(s.isBeginning);
    setAtEnd(s.isEnd);

    const thumb = thumbRef.current;
    if (thumb) {
      const perView = Number(s.params.slidesPerView) || 1;
      const visible = Math.min(1, perView / Math.max(1, s.slides.length));
      thumb.style.width = `${visible * 100}%`;
      thumb.style.transform = `translateX(${s.progress * (1 / visible - 1) * 100}%)`;
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="карусель"
      aria-label="Свежие работы"
    >
      {/* Обёртка даёт «выглядывающим» слайдам место за границей контейнера */}
      <div
        className={`-mx-6 overflow-x-clip px-6 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
      >
        <Swiper
          modules={[A11y, Keyboard]}
          style={{ overflow: "visible" }}
          grabCursor
          speed={reduceMotion ? 0 : 450}
          slidesPerView={1.15}
          spaceBetween={20}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          keyboard={{ enabled: true, onlyInViewport: true }}
          a11y={{
            prevSlideMessage: "Предыдущая работа",
            nextSlideMessage: "Следующая работа",
          }}
          onSwiper={(s) => {
            swiperRef.current = s;
            sync(s);
            setReady(true);
          }}
          onSlideChange={sync}
          onProgress={sync}
          onBreakpoint={sync}
          onResize={sync}
        >
          {slides.map((s) => (
            <SwiperSlide key={s.id} className="!h-auto">
              <Link
                href={s.href}
                draggable={false}
                className="group glass flex h-full flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative aspect-[3/2] overflow-hidden">
                  <CoverImage
                    src={s.imageUrl}
                    alt={`${s.carTitle}: ${s.categoryLabel}`}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 82vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-t from-zinc-950/50 via-transparent to-transparent"
                  />
                  <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] text-zinc-200">
                    {s.categoryLabel}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg">{s.carTitle}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-400">
                    {s.workSummary}
                  </p>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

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
            disabled={atStart}
            onClick={() => swiperRef.current?.slidePrev()}
            className={arrowCls}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Следующие работы"
            disabled={atEnd}
            onClick={() => swiperRef.current?.slideNext()}
            className={arrowCls}
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
