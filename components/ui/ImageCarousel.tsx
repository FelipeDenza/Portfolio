"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useReducedMotion } from "@/components/providers";
import type { ProjectImage } from "@/components/narrative/narrative.data";

const AUTOPLAY_MS = 4500;
const SWIPE_THRESHOLD = 80;

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? "10%" : "-10%", opacity: 0 }),
  center: { x: "0%", opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? "-10%" : "10%", opacity: 0 }),
};

interface ImageCarouselProps {
  slides: ProjectImage[];
  accent: string;
}

/**
 * Hand-rolled carousel (no embla/swiper in the project) matching the site's
 * framer-motion-driven motion language: autoplay with a slow Ken Burns zoom,
 * drag-to-swipe, and a pill dot rail. Autoplay pauses on hover and respects
 * prefers-reduced-motion (manual nav still works either way).
 */
export function ImageCarousel({ slides, accent }: ImageCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [[index, direction], setSlide] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);

  const goTo = (nextIndex: number, dir: number) => {
    setSlide([(nextIndex + slides.length) % slides.length, dir]);
  };
  const next = () => goTo(index + 1, 1);
  const prev = () => goTo(index - 1, -1);

  useEffect(() => {
    if (prefersReducedMotion || paused || slides.length <= 1) return;
    const id = window.setInterval(next, AUTOPLAY_MS);
    return () => window.clearInterval(id);
    // Deliberately re-keyed on `index`: restarts the wait after any advance,
    // manual or automatic, so the interval never fires early post-interaction.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, prefersReducedMotion, slides.length]);

  useEffect(() => {
    [1, -1].forEach((offset) => {
      const preload = new window.Image();
      preload.src = slides[(index + offset + slides.length) % slides.length].src;
    });
  }, [index, slides]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) next();
    else if (info.offset.x > SWIPE_THRESHOLD) prev();
  };

  const active = slides[index];

  return (
    <div
      className="relative overflow-hidden rounded-2xl border shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
      style={{ borderColor: `color-mix(in srgb, ${accent} 30%, transparent)`, background: "var(--color-void)" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-video">
        <AnimatePresence custom={direction} initial={false}>
          <motion.div
            key={active.src}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={handleDragEnd}
          >
            <motion.img
              src={active.src}
              alt={active.alt}
              draggable={false}
              className="h-full w-full object-cover"
              initial={{ scale: 1 }}
              animate={{ scale: prefersReducedMotion ? 1 : 1.08 }}
              transition={{ duration: AUTOPLAY_MS * 2, ease: "easeOut" }}
            />
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={prev}
          aria-label="Imagen anterior"
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-ink/15 bg-void/50 p-2 text-ink/70 backdrop-blur-sm transition-colors hover:border-ink/30 hover:text-ink"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Imagen siguiente"
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-ink/15 bg-void/50 p-2 text-ink/70 backdrop-blur-sm transition-colors hover:border-ink/30 hover:text-ink"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-ink/10 px-4 py-3 sm:px-5">
        <span className="text-mono-xs uppercase tracking-[0.25em] text-ink/50">{active.caption}</span>
        <div className="flex items-center gap-3">
          <span className="text-mono-xs text-ink/30">
            {index + 1} / {slides.length}
          </span>
          <div className="flex items-center gap-1.5">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Ir a la imagen ${i + 1}: ${slide.caption}`}
                onClick={() => goTo(i, i > index ? 1 : -1)}
                className="h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out"
                style={{
                  width: i === index ? "1.5rem" : "0.375rem",
                  background:
                    i === index ? accent : "color-mix(in srgb, var(--color-ink) 20%, transparent)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
