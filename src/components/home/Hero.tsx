"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowRight, ChevronDown, Gem, Lock, ShieldCheck } from "lucide-react";
import { BookingButton } from "@/components/booking/BookingButton";
import { HERO_SLIDES } from "./hero-slides";

const SLIDE_MS = 6500;

const USPS = [
  { icon: Gem, text: "Премиальные полиуретановые плёнки" },
  { icon: ShieldCheck, text: "Гарантия на работы до 5 лет" },
  { icon: Lock, text: "Охраняемый бокс" },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce || HERO_SLIDES.length < 2) return;
    const id = setTimeout(
      () => setIndex((i) => (i + 1) % HERO_SLIDES.length),
      SLIDE_MS,
    );
    return () => clearTimeout(id);
  }, [index, reduce]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const slide = HERO_SLIDES[index];

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-svh items-end overflow-hidden pb-28 pt-36 sm:items-center sm:pb-20"
    >
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-x-0 -bottom-[10%] -top-[10%] -z-10"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 1.4 } }}
            exit={{ opacity: 0, transition: { duration: 1.4 } }}
          >
            <div className="absolute inset-0 animate-kenburns">
              {slide.src ? (
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover"
                />
              ) : (
                <div
                  className="absolute inset-0"
                  style={{ background: slide.fallback }}
                />
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Затемнение: читаемость текста + плавный переход в следующий блок */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-r from-zinc-950/90 via-zinc-950/55 to-zinc-950/10"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-linear-to-t from-zinc-950 to-transparent"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        style={{ y: contentY, opacity: fade }}
        className="relative mx-auto w-full max-w-7xl px-6"
      >
        <motion.p
          variants={item}
          className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-zinc-300"
        >
          <span className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]" />
          Оклейка · Полировка · Керамика
        </motion.p>

        <motion.h1
          variants={item}
          className="mt-6 max-w-3xl font-display text-4xl leading-[1.05] sm:text-6xl lg:text-7xl"
        >
          Невидимая броня
          <br />
          для вашего{" "}
          <span className="bg-linear-to-r from-accent to-sky-400 bg-clip-text text-transparent">
            авто
          </span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-6 max-w-xl text-base text-zinc-300 sm:text-lg"
        >
          Антигравийная оклейка, восстановительная полировка и керамика в
          охраняемом боксе. Фотоотчёт на каждом этапе.
        </motion.p>

        <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
          <BookingButton
            prefill={{ topic: "Консультация" }}
            className="btn-shine rounded-full bg-linear-to-b from-accent to-accent-strong px-7 py-3.5 text-sm font-semibold text-zinc-950 shadow-[0_0_32px_-6px_rgb(34_211_238/0.7)] transition active:scale-95"
          >
            Записаться в бокс
          </BookingButton>
          <Link
            href="/services"
            className="glass group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm transition hover:bg-white/10"
          >
            Рассчитать стоимость
            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <motion.ul variants={item} className="mt-12 flex flex-wrap gap-3">
          {USPS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="glass flex items-center gap-2.5 rounded-full py-2 pl-3 pr-4 text-sm text-zinc-200"
            >
              <Icon className="size-4 text-accent" />
              {text}
            </li>
          ))}
        </motion.ul>
      </motion.div>

      {HERO_SLIDES.length > 1 && (
        <div className="absolute bottom-10 right-6 hidden flex-col items-end gap-3 sm:flex lg:right-10">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">
            {slide.label}
          </p>
          <div className="flex gap-2">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Слайд ${i + 1}: ${s.label}`}
                aria-current={i === index}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === index
                    ? "w-10 bg-accent"
                    : "w-5 bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <a
        href="#packages"
        aria-label="Прокрутить вниз"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-zinc-400 transition hover:text-accent md:block"
      >
        <ChevronDown className="size-6 animate-bounce" />
      </a>
    </section>
  );
}
