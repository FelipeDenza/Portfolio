"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { SmokeBackground } from "./SmokeBackground";
import { useMousePosition } from "@/lib/hooks/useMousePosition";
import { sceneBridge } from "./sceneBridge";
import { useMarkCanvasReadyOnFirstFrame } from "./useCanvasReady";
import { NarrativeWords } from "./NarrativeWords";

function MouseSync() {
  const mouseRef = useMousePosition();
  useFrame(() => {
    sceneBridge.mouse.x = mouseRef.current.x;
    sceneBridge.mouse.y = mouseRef.current.y;
  });
  return null;
}

function ReadyFlag() {
  useMarkCanvasReadyOnFirstFrame();
  return null;
}

export function PersistentCanvas() {
  return (
    <Canvas
      className="pointer-events-none z-(--z-canvas)"
      style={{ position: "fixed", inset: 0 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false }}
      camera={{ position: [0, 0, 5], fov: 50 }}
    >
      <ReadyFlag />
      <MouseSync />
      <SmokeBackground />
      {/* Ambient dust now lives in the DOM-level AmbientParticles layer (ogl),
          replacing the old AmbientParticleGrid — the file stays for easy revert. */}
      <NarrativeWords />
    </Canvas>
  );
}
