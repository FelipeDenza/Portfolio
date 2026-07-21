"use client";

import { useEffect, useState } from "react";
import { sceneBridge } from "@/components/canvas/sceneBridge";
import { actIndexForStep, stepIndexFromProgress } from "./narrative.data";

/**
 * Nearest narrative step for the current scroll position, as React state.
 * Polled via rAF off sceneBridge (which both Lenis and the reduced-motion
 * native fallback feed) instead of subscribing to scroll events — the setState
 * bails out on equal values, so re-renders only happen on actual step changes.
 */
export function useActiveStep(): number {
  const [step, setStep] = useState(0);

  useEffect(() => {
    let frame = requestAnimationFrame(function tick() {
      setStep(stepIndexFromProgress(sceneBridge.scrollProgress));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return step;
}

/** Index into narrativeActs for the act that owns the current step. */
export function useActiveActIndex(): number {
  const step = useActiveStep();
  return actIndexForStep(step);
}
