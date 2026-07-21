"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { colors } from "@/lib/tokens";
import { useReducedMotion } from "@/components/providers";
import { smokeVertexShader, smokeFragmentShader } from "./shaders/smoke";

// THREE.Color runs hex input through automatic sRGB<->linear color management,
// which only round-trips correctly for three.js's built-in materials. This
// shader writes gl_FragColor directly, so that conversion just darkens the
// uniform with nothing undoing it on the way out — parse hex manually instead.
function hexToVec3(hex: string): THREE.Vector3 {
  const int = parseInt(hex.replace("#", ""), 16);
  return new THREE.Vector3(((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255);
}

export function SmokeBackground() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();
  const prefersReducedMotion = useReducedMotion();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uColorVoid: { value: hexToVec3(colors.void) },
      // Mixes up to surfaceRaised rather than surface — the tighter void/surface
      // gap reads as imperceptibly flat on screen; this gives the noise real depth.
      uColorSurface: { value: hexToVec3(colors.surfaceRaised) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((_, delta) => {
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uResolution.value.set(size.width, size.height);
    if (prefersReducedMotion) return;
    material.uniforms.uTime.value += delta;
  });

  return (
    <mesh renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={smokeVertexShader}
        fragmentShader={smokeFragmentShader}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
