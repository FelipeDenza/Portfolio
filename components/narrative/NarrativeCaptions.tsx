"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { useActiveActIndex } from "./useActiveStep";
import { narrativeActs } from "./narrative.data";

/**
 * One-line mono caption for whichever act owns the viewport — the whisper of
 * content the pure-canvas narrative keeps (echoing the small texts on
 * aboutluca.com). Swaps with a cross-fade keyed on the act id. Acts without a
 * caption (stack, experiencia, materias) bring their own overlay component instead.
 */
export function NarrativeCaptions() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const act = narrativeActs[useActiveActIndex()];
  const visible = phase === "ready";
  const shift = prefersReducedMotion ? 0 : 10;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[14%] z-(--z-hud) flex justify-center px-(--space-gutter)">
      <AnimatePresence mode="wait">
        {visible && act.caption && (
          <motion.p
            key={act.id}
            initial={{ opacity: 0, y: shift }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -shift }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl text-center text-mono-sm uppercase tracking-[0.25em] text-ink/60"
          >
            {act.href ? (
              <a
                href={act.href}
                className="pointer-events-auto transition-colors hover:text-ink"
              >
                {act.caption}
              </a>
            ) : (
              act.caption
            )}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
