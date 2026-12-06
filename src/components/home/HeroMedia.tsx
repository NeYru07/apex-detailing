"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CoverImage } from "@/components/ui/CoverImage";
import type { HeroSlide } from "./hero-slides";

const IMAGE_SLIDE_MS = 6500;
const MAX_VIDEO_MS = 15000; // страховка, если видео не дошло до конца
const FADE_MS = 1000;
const NEXT_READY_TIMEOUT_MS = 5000; // сколько ждём готовности следующего видео
const WARM_FALLBACK_MS = 4000; // когда начинать подгрузку остальных, даже если первое ещё грузится

type NavigatorWithConnection = Navigator & {
  connection?: { saveData?: boolean };
};

interface Props {
  slides: HeroSlide[];
  index: number;
  inView: boolean;
  onAdvance: () => void; // должна быть стабильной ссылкой (useCallback)
}

export function HeroMedia({ slides, index, inView, onAdvance }: Props) {
  const reduce = useReducedMotion();
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const advancing = useRef(false);
  const indexRef = useRef(index);
  const [broken, setBroken] = useState<ReadonlySet<number>>(() =>
    typeof navigator !== "undefined" &&
    (navigator as NavigatorWithConnection).connection?.saveData
      ? new Set(slides.map((_, i) => i))
      : new Set(),
  );
  const [warm, setWarm] = useState(false); // можно ли подгружать видео остальных слайдов

  const count = slides.length;
  const nextIndex = (index + 1) % count;

  const hasVideo = useCallback(
    (i: number) => !!slides[i]?.video && !reduce && !broken.has(i),
    [slides, reduce, broken],
  );
  const currentHasVideo = hasVideo(index);

  const markBroken = (i: number) => setBroken((prev) => new Set(prev).add(i));

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  // Остальные ролики подгружаем в фоне, когда первое уже играет (или по таймеру)
  useEffect(() => {
    const id = setTimeout(() => setWarm(true), WARM_FALLBACK_MS);
    return () => clearTimeout(id);
  }, []);

  // Играет только активный ролик и только пока hero виден
  useEffect(() => {
    const video = videoRefs.current[index];
    if (!video) return;
    if (inView)
      void video.play().catch(() => {}); // автоплей может быть заблокирован: останется заставка
    else video.pause();
  }, [index, inView, currentHasVideo]);

  // Ушедшие ролики перематываем в начало, только когда их слой уже полностью скрыт
  useEffect(() => {
    advancing.current = false;
    const timers = videoRefs.current.map((video, i) => {
      if (!video || i === index) return undefined;
      return setTimeout(() => {
        video.pause();
        video.currentTime = 0;
      }, FADE_MS + 300);
    });
    return () => timers.forEach((t) => t && clearTimeout(t));
  }, [index]);

  // Переключаемся, только когда следующее видео готово: на экране не мелькает заставка
  const requestAdvance = useCallback(() => {
    if (advancing.current) return;
    advancing.current = true;

    const startIndex = indexRef.current;
    const next = hasVideo(nextIndex) ? videoRefs.current[nextIndex] : null;
    if (count < 2 || !next || next.readyState >= 3) {
      onAdvance();
      return;
    }

    const go = () => {
      clearTimeout(timer);
      next.removeEventListener("canplay", go);
      if (indexRef.current === startIndex) onAdvance(); // слайд мог смениться вручную, пока ждали
    };
    const timer = setTimeout(go, NEXT_READY_TIMEOUT_MS);
    next.addEventListener("canplay", go, { once: true });
  }, [count, nextIndex, hasVideo, onAdvance]);

  useEffect(() => {
    if (count < 2 || !inView || reduce) return;
    const id = setTimeout(
      requestAdvance,
      currentHasVideo ? MAX_VIDEO_MS : IMAGE_SLIDE_MS,
    );
    return () => clearTimeout(id);
  }, [index, inView, reduce, currentHasVideo, count, requestAdvance]);

  return (
    <>
      {slides.map((slide, i) => {
        const active = i === index;
        const video = hasVideo(i) ? slide.video : undefined;
        const preloadVideo = i === 0 || warm;

        return (
          <div
            key={slide.label}
            aria-hidden={!active}
            // новый слой проявляется поверх старого; старый гаснет с задержкой, когда уже закрыт: без «провала» в фон
            className={`absolute inset-0 transition-opacity duration-1000 ${
              active ? "z-10 opacity-100" : "z-0 opacity-0 delay-1000"
            }`}
          >
            {video ? (
              <video
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                src={video.mp4}
                poster={slide.poster}
                muted
                playsInline
                preload={preloadVideo ? "auto" : "none"}
                loop={count === 1}
                aria-label={slide.alt}
                onEnded={() => active && requestAdvance()}
                onCanPlayThrough={i === 0 ? () => setWarm(true) : undefined}
                onError={() => markBroken(i)}
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <div
                className={`absolute inset-0 ${active ? "animate-kenburns" : ""}`}
              >
                {slide.poster ? (
                  <CoverImage
                    src={slide.poster}
                    alt={slide.alt}
                    sizes="100vw"
                    priority={i === 0}
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-placeholder" />
                )}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
