"use client";

import { useState } from "react";
import { useReducedMotion } from "@/components/providers";
import { Particles } from "./Particles";

// Ink tones only — the drifting dust must read as part of the monochrome
// atmosphere, not as a colored effect layered on top of it.
const INK_PALETTE = ["#ece8e1", "#b8b4ac", "#6f6c66"];

/**
 * Full-viewport ambient layer using the Vue Bits Particles port. Sits just
 * above the persistent R3F canvas (which is opaque, so it can't go behind it)
 * — the particles read as dust motes floating in front of the smoke.
 * Reduced motion keeps the field but freezes it: speed 0, no rotation, no
 * hover parallax.
 */
export function AmbientParticles() {
  const prefersReducedMotion = useReducedMotion();
  // Lazy init: window doesn't exist during SSR; the value is only consumed
  // client-side by the effect inside <Particles>.
  const [pixelRatio] = useState(() =>
    typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-[5]" aria-hidden="true">
      <Particles
        particleColors={INK_PALETTE}
        particleCount={220}
        particleSpread={10}
        speed={prefersReducedMotion ? 0 : 0.08}
        particleBaseSize={90}
        sizeRandomness={1}
        alphaParticles
        moveParticlesOnHover={!prefersReducedMotion}
        particleHoverFactor={0.6}
        cameraDistance={20}
        disableRotation={prefersReducedMotion}
        pixelRatio={pixelRatio}
      />
    </div>
  );
}
