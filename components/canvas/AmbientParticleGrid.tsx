"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { colors } from "@/lib/tokens";
import { useReducedMotion } from "@/components/providers";
import { sceneBridge } from "./sceneBridge";

const GRID_COLUMNS = 28;
const GRID_ROWS = 16;
const SPACING = 0.85;

export function AmbientParticleGrid() {
  const pointsRef = useRef<THREE.Points>(null);
  const prefersReducedMotion = useReducedMotion();

  const positions = useMemo(() => {
    const array = new Float32Array(GRID_COLUMNS * GRID_ROWS * 3);
    let i = 0;
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLUMNS; col++) {
        array[i++] = (col - (GRID_COLUMNS - 1) / 2) * SPACING;
        array[i++] = (row - (GRID_ROWS - 1) / 2) * SPACING;
        array[i++] = 0;
      }
    }
    return array;
  }, []);

  useFrame(() => {
    const points = pointsRef.current;
    if (!points || prefersReducedMotion) return;
    // Gentle parallax toward the cursor — lerp so it trails, never snaps.
    const targetRotY = sceneBridge.mouse.x * 0.05;
    const targetRotX = -sceneBridge.mouse.y * 0.03;
    points.rotation.y += (targetRotY - points.rotation.y) * 0.04;
    points.rotation.x += (targetRotX - points.rotation.x) * 0.04;
  });

  return (
    <points ref={pointsRef} position={[0, 0, -3]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={colors.ink}
        size={0.02}
        sizeAttenuation
        transparent
        opacity={0.18}
        depthWrite={false}
      />
    </points>
  );
}
