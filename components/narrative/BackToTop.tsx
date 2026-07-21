"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { lenisBridge } from "@/lib/lenis/lenisBridge";
import { sceneBridge } from "@/components/canvas/sceneBridge";
import { useActiveActIndex } from "./useActiveStep";
import { narrativeActs } from "./narrative.data";

const HABLEMOS_ACT_INDEX = narrativeActs.findIndex((act) => act.id === "hablemos");

/**
 * "Volver arriba" for the final act: sits below the HABLEMOS caption and rides
 * the whole story back to FELIPE DENZA through Lenis. Under reduced motion
 * there is no Lenis instance — jump instantly via native scroll instead.
 */
export function BackToTop() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const activeAct = useActiveActIndex();
  const visible = phase === "ready" && activeAct === HABLEMOS_ACT_INDEX;
  const shift = prefersReducedMotion ? 0 : 10;

  const scrollToTop = () => {
    const lenis = lenisBridge.instance;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo(0, 0);
      sceneBridge.scrollProgress = 0;
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[7%] z-(--z-hud) flex justify-center px-(--space-gutter)">
      <AnimatePresence>
        {visible && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            initial={{ opacity: 0, y: shift }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -shift }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto inline-flex items-center gap-2 text-mono-sm uppercase tracking-[0.25em] text-ink/60 transition-colors hover:text-ink"
          >
            Volver arriba
            <span aria-hidden="true">↑</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
