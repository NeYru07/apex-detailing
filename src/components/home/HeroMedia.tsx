"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CoverImage } from "@/components/ui/CoverImage";
import type { HeroSlide } from "./hero-slides";

const IMAGE_SLIDE_MS = 6500;
const MAX_VIDEO_MS = 10000;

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
  const [playing, setPlaying] = useState<ReadonlySet<number>>(new Set());
  const [broken, setBroken] = useState<ReadonlySet<number>>(new Set());

  const canUseVideo = (i: number) =>
    !!slides[i]?.video && !reduce && !broken.has(i);
  const currentHasVideo = canUseVideo(index);

  // Воспроизводим только активный слайд и только пока hero виден
  useEffect(() => {
    const saveData = (navigator as NavigatorWithConnection).connection
      ?.saveData;
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i === index && inView && !saveData) {
        void video.play().catch(() => {}); // автоплей может быть заблокирован: останется постер
      } else {
        video.pause();
        if (i !== index) video.currentTime = 0;
      }
    });
  }, [index, inView, reduce]);

  // Смена слайда: для видео по ended + страховочный таймер, для фото по таймеру
  useEffect(() => {
    if (slides.length < 2 || !inView || reduce) return;
    const id = setTimeout(
      onAdvance,
      currentHasVideo ? MAX_VIDEO_MS : IMAGE_SLIDE_MS,
    );
    return () => clearTimeout(id);
  }, [index, inView, reduce, currentHasVideo, slides.length, onAdvance]);

  const markBroken = (i: number) => setBroken((prev) => new Set(prev).add(i));

  return (
    <>
      {slides.map((slide, i) => {
        const active = i === index;
        const hasVideo = canUseVideo(i);

        return (
          <div
            key={slide.label}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ${active ? "opacity-100" : "opacity-0"}`}
          >
            <div
              className={`absolute inset-0 ${active && !slide.video ? "animate-kenburns" : ""}`}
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

            {hasVideo && slide.video && (
              <video
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                muted
                playsInline
                preload="metadata"
                loop={slides.length === 1}
                aria-label={slide.alt}
                onPlaying={() => setPlaying((prev) => new Set(prev).add(i))}
                onEnded={() => active && onAdvance()}
                onError={() => markBroken(i)}
                className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${
                  playing.has(i) ? "opacity-100" : "opacity-0"
                }`}
              >
                {slide.video.webm && (
                  <source src={slide.video.webm} type="video/webm" />
                )}
                {/* ошибка загрузки файла приходит на последний <source> */}
                <source
                  src={slide.video.mp4}
                  type="video/mp4"
                  onError={() => markBroken(i)}
                />
              </video>
            )}
          </div>
        );
      })}
    </>
  );
}
