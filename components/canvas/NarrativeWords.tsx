"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap/gsapConfig";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { colors } from "@/lib/tokens";
import { actFormationProfile, narrativeActs } from "@/components/narrative/narrative.data";
import { ParticleTextField } from "./ParticleTextField";
import { sceneBridge } from "./sceneBridge";

function readAntonFontFamily(): string {
  if (typeof window === "undefined") return "sans-serif";
  const value = getComputedStyle(document.documentElement).getPropertyValue("--font-anton");
  return value ? `${value.trim()}, sans-serif` : "sans-serif";
}

/**
 * One particle word per narrative act, all living in the persistent canvas.
 * Scroll position decides which word is assembled (see actFormationProfile);
 * the first act is additionally gated behind the preloader's "enter" click so
 * the name still gets its dramatic build-up instead of just existing on load.
 */
export function NarrativeWords() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const [fontFamily] = useState(readAntonFontFamily);

  const enterGateRef = useRef({ value: 0 });
  const entered = phase === "revealing" || phase === "ready";

  useEffect(() => {
    if (!entered) return;
    if (prefersReducedMotion) {
      enterGateRef.current.value = 1;
      return;
    }
    const tween = gsap.to(enterGateRef.current, { value: 1, duration: 2.4, ease: "power3.out" });
    return () => {
      tween.kill();
    };
  }, [entered, prefersReducedMotion]);

  return (
    <>
      {narrativeActs.map((act, index) => (
        <ParticleTextField
          key={act.id}
          text={act.word}
          fontFamily={fontFamily}
          fontSizePx={act.fontSizePx}
          color={colors.ink}
          reducedMotion={prefersReducedMotion}
          position={act.position}
          maxScale={act.maxScale}
          getProgress={() => {
            const profile = actFormationProfile(index, sceneBridge.scrollProgress);
            return index === 0 ? profile * enterGateRef.current.value : profile;
          }}
        />
      ))}
    </>
  );
}
