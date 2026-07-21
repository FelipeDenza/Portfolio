"use client";

import { useEffect, useState } from "react";
import { onCanvasReady } from "@/components/canvas/useCanvasReady";
import { motion as motionTokens } from "@/lib/tokens";
import { useLoadingPhase } from "@/components/providers";

/**
 * Merges real readiness signals (fonts, first canvas frame, a floor minimum
 * display time) into one smoothed 0-100 counter, with a hard timeout so the
 * preloader can never hang indefinitely. Flips LoadingProvider to "revealing"
 * once everything's ready.
 */
export function usePreloaderProgress(): number {
  const { phase, setPhase } = useLoadingPhase();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase !== "loading") return;

    let cancelled = false;
    let fontsReady = false;
    let canvasReady = false;
    let minTimeElapsed = false;
    let current = 0;

    // The phase switch (which swaps the counter for the "Entrar" button)
    // waits for the animated counter itself to reach 100, not just for the
    // readiness flags to flip — otherwise it can fire while the smoothed
    // number is still catching up (e.g. stalled around 70) and the jump to
    // "awaiting-enter" yanks the counter away before it ever reads 100.
    let rafId: number;
    const animate = () => {
      if (cancelled) return;
      const allReady = fontsReady && canvasReady && minTimeElapsed;
      const readyFraction =
        (Number(fontsReady) + Number(canvasReady) + Number(minTimeElapsed)) / 3;
      // Never count backward; creep forward slowly even mid-wait so the
      // counter always feels alive rather than stalling on one number.
      const target = allReady ? 100 : Math.max(readyFraction * 100, current);
      const cap = allReady ? 100 : 99;
      current = Math.min(cap, current + (target - current) * 0.12 + 0.15);
      setProgress(current);

      if (allReady && current >= 99.9) {
        setPhase("awaiting-enter");
        return;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    document.fonts.ready.then(() => {
      fontsReady = true;
    });

    const unsubscribeCanvas = onCanvasReady(() => {
      canvasReady = true;
    });

    const minTimeTimer = setTimeout(() => {
      minTimeElapsed = true;
    }, motionTokens.preloaderMinMs);

    const hardTimeoutTimer = setTimeout(() => {
      if (!cancelled) setPhase("awaiting-enter");
    }, motionTokens.preloaderTimeoutMs);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      unsubscribeCanvas();
      clearTimeout(minTimeTimer);
      clearTimeout(hardTimeoutTimer);
    };
  }, [phase, setPhase]);

  // Derived directly rather than synced back via a second effect: once phase
  // has moved on, the counter is done regardless of where the rAF loop was.
  return phase === "loading" ? Math.min(100, Math.round(progress)) : 100;
}
