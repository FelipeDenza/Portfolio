"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { scrollLock } from "@/lib/lenis/lenisBridge";
import { useActiveActIndex } from "./useActiveStep";
import { ProjectDemoTrigger } from "./ProjectDemoTrigger";
import { narrativeActs, projectsData, type NarrativeProject } from "./narrative.data";

const PROJECTS_ACT_INDEX = narrativeActs.findIndex((act) => act.id === "experiencia");

/**
 * Clickable project index for the EXPERIENCIA act: each name opens an in-place
 * summary card (the distilled old Works section) over the frozen narrative.
 */
export function NarrativeProjects() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const activeAct = useActiveActIndex();
  const [selected, setSelected] = useState<NarrativeProject | null>(null);
  const listVisible = phase === "ready" && activeAct === PROJECTS_ACT_INDEX;
  const shift = prefersReducedMotion ? 0 : 10;

  // Freeze the narrative while a card is open: wheel/touch die in Lenis's
  // virtualScroll via scrollLock; overflow:hidden covers keyboard/scrollbar
  // and the reduced-motion native-scroll mode, which has no Lenis at all.
  useEffect(() => {
    if (!selected) return;
    scrollLock.acquire();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      scrollLock.release();
      window.removeEventListener("keydown", handleKey);
    };
  }, [selected]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-[14%] z-(--z-hud) flex justify-center px-(--space-gutter)">
        <AnimatePresence>
          {listVisible && (
            <motion.ul
              initial={{ opacity: 0, y: shift }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -shift }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-2"
            >
              {projectsData.map((project) => (
                <li key={project.code}>
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className="pointer-events-auto inline-flex items-baseline gap-2 text-mono-sm uppercase tracking-[0.25em] text-ink/60 transition-colors hover:text-ink"
                  >
                    <span className="text-mono-xs text-ink/30" aria-hidden="true">
                      {project.code}
                    </span>
                    {project.title}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-(--z-overlay) flex items-center justify-center p-(--space-gutter)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <button
              type="button"
              aria-label="Cerrar ficha"
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-void/80 backdrop-blur-sm"
            />
            <motion.article
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              initial={{ opacity: 0, y: shift }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: shift }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-h-[80vh] w-full max-w-xl overflow-y-auto border bg-surface p-8 sm:p-10"
              style={{
                borderColor: `${selected.accent}59`,
                boxShadow: `0 0 24px ${selected.accent}38, 0 0 72px ${selected.accent}1f`,
              }}
            >
              <button
                type="button"
                autoFocus
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 text-mono-xs uppercase tracking-[0.25em] text-ink/50 transition-colors hover:text-ink"
              >
                Cerrar ✕
              </button>

              <span className="text-mono-xs uppercase tracking-[0.3em] text-ink/40">
                N°{selected.code} — {selected.year} — {selected.role}
              </span>
              <h3 className="mt-3 font-display text-display-md" style={{ color: selected.accent }}>
                {selected.title}
              </h3>
              <p className="mt-5 text-mono-base text-ink/80">{selected.description}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {selected.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-ink/15 px-2 py-0.5 text-mono-xs uppercase tracking-[0.15em] text-ink/60"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-8 text-mono-sm uppercase tracking-[0.2em]">
                {selected.link.type === "repo" ? (
                  <a
                    href={selected.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-ink/80 underline decoration-ink/30 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/80"
                  >
                    Ver repositorio
                    <span aria-hidden="true">→</span>
                  </a>
                ) : (
                  <ProjectDemoTrigger
                    title={selected.title}
                    code={selected.code}
                    year={selected.year}
                    accent={selected.accent}
                    images={selected.link.images}
                  />
                )}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
