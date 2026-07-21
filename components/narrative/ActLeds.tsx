"use client";

import { motion } from "framer-motion";
import { useLoadingPhase } from "@/components/providers";
import { useActiveActIndex } from "./useActiveStep";
import { narrativeActs } from "./narrative.data";

const LED_ON = "#ff3b30";
const LED_OFF = "#4a1310";

/**
 * One tiny LED per act on the right edge — the story's position indicator,
 * replacing both the old numbered edge ruler and the footer step counter.
 * LEDs light up cumulatively: every act already reached stays burning red,
 * acts still ahead sit unlit in a dim ember red (scrolling back up unlights
 * them again).
 */
export function ActLeds() {
  const { phase } = useLoadingPhase();
  const activeAct = useActiveActIndex();
  const visible = phase === "ready";

  return (
    <motion.ol
      aria-label="Sección actual"
      className="pointer-events-none fixed right-4 top-1/2 z-(--z-hud) flex -translate-y-1/2 flex-col items-center gap-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      {narrativeActs.map((act, index) => {
        const on = index <= activeAct;
        return (
          <li key={act.id} aria-current={index === activeAct ? "step" : undefined}>
            <span className="sr-only">{act.word}</span>
            <span
              aria-hidden="true"
              className="block h-2 w-2 rounded-full transition-all duration-500"
              style={{
                backgroundColor: on ? LED_ON : LED_OFF,
                boxShadow: on
                  ? `0 0 6px ${LED_ON}cc, 0 0 16px ${LED_ON}59`
                  : "none",
              }}
            />
          </li>
        );
      })}
    </motion.ol>
  );
}
