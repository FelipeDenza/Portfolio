"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { siteData } from "@/lib/siteData";
import { useActiveActIndex } from "./useActiveStep";
import { narrativeActs } from "./narrative.data";

const HABLEMOS_ACT_INDEX = narrativeActs.findIndex((act) => act.id === "hablemos");

/**
 * Contact block for the final act — replaces the one-line email caption
 * HABLEMOS used to have: email on top, GitHub/LinkedIn underneath. Sits in
 * the caption band (bottom 14%), above the BackToTop button (bottom 7%).
 */
export function NarrativeContact() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const activeAct = useActiveActIndex();
  const visible = phase === "ready" && activeAct === HABLEMOS_ACT_INDEX;
  const shift = prefersReducedMotion ? 0 : 10;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[14%] z-(--z-hud) flex justify-center px-(--space-gutter)">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: shift }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -shift }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <a
              href={`mailto:${siteData.email}`}
              className="pointer-events-auto text-mono-sm uppercase tracking-[0.25em] text-ink/70 transition-colors hover:text-ink"
            >
              {siteData.email}
            </a>
            <div className="flex items-center gap-8">
              <a
                href={siteData.github}
                target="_blank"
                rel="noreferrer"
                className="pointer-events-auto text-mono-sm uppercase tracking-[0.25em] text-ink/60 transition-colors hover:text-ink"
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a
                href={siteData.linkedin}
                target="_blank"
                rel="noreferrer"
                className="pointer-events-auto text-mono-sm uppercase tracking-[0.25em] text-ink/60 transition-colors hover:text-ink"
              >
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
