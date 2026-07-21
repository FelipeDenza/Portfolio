"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/components/providers";
import { scrollLock } from "@/lib/lenis/lenisBridge";
import { ImageCarousel } from "@/components/ui/ImageCarousel";
import type { ProjectImage } from "./narrative.data";

interface ProjectDemoTriggerProps {
  title: string;
  code: string;
  year: string;
  accent: string;
  images: ProjectImage[];
}

/**
 * "Ver demo" link + floating gallery modal, portaled to document.body.
 * Necessary because both card surfaces that render this (ProjectStack's
 * pinned deck, NarrativeProjects' detail dialog) write live CSS `transform`
 * on ancestor elements, which would otherwise re-anchor a `position: fixed`
 * modal to that ancestor instead of the viewport.
 */
export function ProjectDemoTrigger({ title, code, year, accent, images }: ProjectDemoTriggerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const shift = prefersReducedMotion ? 0 : 12;

  useEffect(() => {
    if (!open) return;
    scrollLock.acquire();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      scrollLock.release();
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 text-ink/80 underline decoration-ink/30 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/80"
      >
        Ver demo
        <span aria-hidden="true">→</span>
      </button>

      {open &&
        createPortal(
          <AnimatePresence>
            <motion.div
              className="fixed inset-0 z-(--z-overlay) flex items-center justify-center p-(--space-gutter)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <button
                type="button"
                aria-label="Cerrar demo"
                onClick={() => setOpen(false)}
                className="absolute inset-0 bg-void/85 backdrop-blur-sm"
              />
              <motion.article
                role="dialog"
                aria-modal="true"
                aria-label={`Demo de ${title}`}
                initial={{ opacity: 0, y: shift }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shift }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border bg-surface p-6 sm:p-8"
                style={{
                  borderColor: `color-mix(in srgb, ${accent} 35%, transparent)`,
                  boxShadow: `0 0 24px color-mix(in srgb, ${accent} 22%, transparent), 0 0 72px color-mix(in srgb, ${accent} 12%, transparent)`,
                }}
              >
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(false)}
                  className="absolute right-4 top-4 text-mono-xs uppercase tracking-[0.25em] text-ink/50 transition-colors hover:text-ink"
                >
                  Cerrar ✕
                </button>

                <span className="text-mono-xs uppercase tracking-[0.3em] text-ink/40">
                  N°{code} — {year} — Demo
                </span>
                <h3 className="mt-2 font-display text-display-md" style={{ color: accent }}>
                  {title}
                </h3>

                <p className="mt-4 max-w-2xl text-mono-sm text-ink/75">
                  El proyecto está casi terminado: quedan algunos detalles por pulir y falta el
                  deploy a producción. Mientras tanto, dejo esta demo para que puedas ver cómo va
                  quedando.
                </p>
                <p className="mt-2 max-w-2xl text-mono-xs text-ink/45">
                  No incluyo el repositorio: es un trabajo real que se va a lanzar a producción.
                </p>

                <div className="mt-6">
                  <ImageCarousel slides={images} accent={accent} />
                </div>
              </motion.article>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
