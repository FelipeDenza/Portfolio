"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLoadingPhase } from "@/components/providers";
import { usePreloaderProgress } from "./usePreloaderProgress";
import { PreloaderCounter } from "./PreloaderCounter";

export function Preloader() {
  const { phase, setPhase } = useLoadingPhase();
  const progress = usePreloaderProgress();
  // The glow grows with the counter — by the time it hits 100 the light
  // feels like it's radiating out of the text rather than sitting on flat black.
  const glowOpacity = phase === "loading" ? 0.3 + (progress / 100) * 0.5 : 0.8;

  return (
    <AnimatePresence>
      {phase !== "ready" && (
        <motion.div
          className="fixed inset-0 z-(--z-preloader) flex flex-col items-center justify-center gap-6 bg-void"
          animate={{ opacity: phase === "revealing" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={() => {
            if (phase === "revealing") setPhase("ready");
          }}
          style={{ pointerEvents: phase === "revealing" ? "none" : "auto" }}
        >
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle 130px at center, rgba(236,232,225,0.38) 0%, rgba(236,232,225,0.31) 8%, rgba(236,232,225,0.24) 18%, rgba(236,232,225,0.18) 28%, rgba(236,232,225,0.12) 40%, rgba(236,232,225,0.07) 54%, rgba(236,232,225,0.04) 68%, rgba(236,232,225,0.015) 82%, transparent 100%)",
            }}
            animate={{
              opacity: glowOpacity,
              // Heartbeat: a quick lub-dub double pulse, then a rest — not a
              // plain sine wobble — looped for as long as the preloader is up.
              scale: [1, 1.16, 1, 1.1, 1, 1],
            }}
            transition={{
              opacity: { duration: 0.5, ease: "easeOut" },
              scale: {
                duration: 1.6,
                times: [0, 0.16, 0.32, 0.48, 0.64, 1],
                ease: "easeInOut",
                repeat: Infinity,
                repeatDelay: 0.5,
              },
            }}
          />
          <div
            aria-hidden="true"
            className="atmosphere-grain pointer-events-none absolute -inset-1/2 opacity-[0.05] mix-blend-overlay"
          />

          <span className="relative text-mono-xs uppercase tracking-[0.3em] text-ink/40">
            Felipe Denza — Portfolio
          </span>
          {phase === "loading" ? (
            <>
              <PreloaderCounter progress={progress} />
              <div className="relative h-px w-40 overflow-hidden bg-ink/10">
                <div className="h-full bg-ink" style={{ width: `${progress}%` }} />
              </div>
            </>
          ) : (
            // "revealing" keeps rendering the button so the overlay fades out
            // over it instead of flashing the counter back for a frame.
            <motion.button
              type="button"
              onClick={() => setPhase("revealing")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="relative text-mono-sm uppercase tracking-[0.5em] text-ink transition-opacity hover:opacity-60"
            >
              Entrar
            </motion.button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
