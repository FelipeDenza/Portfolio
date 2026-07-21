"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sampleTextToPoints } from "@/lib/three/sampleTextToPoints";
import { sceneBridge } from "./sceneBridge";
import { particlesVertexShader, particlesFragmentShader } from "./shaders/particles";

function hexToVec3(hex: string): THREE.Vector3 {
  const int = parseInt(hex.replace("#", ""), 16);
  return new THREE.Vector3(((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255);
}

// Static "letters inclined in space" tilt — a permanent aesthetic choice, not
// motion, so it stays applied even under prefers-reduced-motion.
const BASE_TILT_X = -0.12;
const DISPLACE_RADIUS = 0.45;
const DISPLACE_STRENGTH = 0.11;

export interface ParticleTextFieldProps {
  text: string;
  fontFamily: string;
  fontSizePx?: number;
  color: string;
  /**
   * Per-frame formation target in [0, 1] — 0 fully dispersed, 1 fully
   * assembled. Read inside useFrame (never during render) so scroll can drive
   * assembly without a React re-render per tick.
   */
  getProgress: () => number;
  reducedMotion: boolean;
  position?: [number, number, number];
  /** Upper bound on the auto-fit scale — prevents oversizing on very wide screens. */
  maxScale?: number;
  pointSize?: number;
}

export function ParticleTextField({
  text,
  fontFamily,
  fontSizePx = 220,
  color,
  getProgress,
  reducedMotion,
  position = [0, 0, 0],
  maxScale = 1.1,
  pointSize = 2.6,
}: ParticleTextFieldProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  const { positions: targetPositions, count } = useMemo(
    () => sampleTextToPoints({ text, fontFamily, fontSizePx }),
    [text, fontFamily, fontSizePx]
  );

  // Auto-fit to the current viewport (in world units) rather than a fixed
  // scale — the sampled text is often wider than a narrow/mobile frustum.
  const fitScale = useMemo(() => {
    if (count === 0) return 1;
    let minX = Infinity;
    let maxX = -Infinity;
    for (let i = 0; i < count; i++) {
      const x = targetPositions[i * 3];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
    const textWorldWidth = Math.max(0.0001, maxX - minX);
    const maxWidthFraction = 0.86;
    return Math.min((viewport.width * maxWidthFraction) / textWorldWidth, maxScale);
  }, [targetPositions, count, viewport.width, maxScale]);

  // Random scatter origins/delays only need to be generated once per mount —
  // a useState lazy initializer is the correct place for one-time impure
  // setup like Math.random(), unlike useMemo which must stay pure.
  const [{ originPositions, delays }] = useState(() => {
    const origins = new Float32Array(count * 3);
    const delayArr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3 + Math.random() * 5;
      origins[i * 3] = Math.cos(angle) * radius;
      origins[i * 3 + 1] = Math.sin(angle) * radius * 0.6;
      origins[i * 3 + 2] = (Math.random() - 0.5) * 5;
      delayArr[i] = Math.random() * 0.6;
    }
    return { originPositions: origins, delays: delayArr };
  });

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uReveal: { value: 1 },
      uSectionVisible: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: pointSize },
      uColor: { value: hexToVec3(color) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseLocal: { value: new THREE.Vector2(0, 100) },
      uDisplaceRadius: { value: DISPLACE_RADIUS },
      uDisplaceStrength: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((_, delta) => {
    const material = materialRef.current;
    if (!material) return;
    if (!reducedMotion) material.uniforms.uTime.value += delta;
    material.uniforms.uMouse.value.set(sceneBridge.mouse.x, sceneBridge.mouse.y);

    // Scroll drives assembly. The extra lerp on top of the (already smooth)
    // Lenis progress keeps direct jumps — scrollbar drags, Home/End — from
    // snapping the particles instantly. Reduced motion skips the scatter
    // travel entirely: the word is either formed or not.
    const target = Math.min(1, Math.max(0, getProgress()));
    if (reducedMotion) {
      material.uniforms.uProgress.value = target > 0.5 ? 1 : 0;
    } else {
      const progressLerp = 1 - Math.exp(-6 * delta);
      material.uniforms.uProgress.value +=
        (target - material.uniforms.uProgress.value) * progressLerp;
    }

    // Alpha follows formation but reaches full opacity early, so dispersed
    // words are truly invisible (scattered particles keep alpha 0.2 in the
    // vertex shader — without this every idle act would faintly haze the
    // screen). Frame-rate-independent decay, same reasoning as the lerp above.
    const alphaTarget = Math.min(1, material.uniforms.uProgress.value * 4);
    const visibilityLerp = 1 - Math.exp(-10 * delta);
    material.uniforms.uSectionVisible.value +=
      (alphaTarget - material.uniforms.uSectionVisible.value) * visibilityLerp;

    // Fully faded-out words skip rendering entirely — with one field per act
    // alive at all times, this is what keeps the idle ones free.
    if (groupRef.current) {
      groupRef.current.visible = target > 0 || material.uniforms.uSectionVisible.value > 0.004;
    }

    // Liquid displacement — respects reduced motion by simply staying off.
    material.uniforms.uDisplaceStrength.value = reducedMotion ? 0 : DISPLACE_STRENGTH;
    if (!reducedMotion) {
      const worldMouseX = sceneBridge.mouse.x * (viewport.width / 2);
      const worldMouseY = -sceneBridge.mouse.y * (viewport.height / 2);
      const targetLocalX = (worldMouseX - position[0]) / fitScale;
      const targetLocalY = (worldMouseY - position[1]) / fitScale;
      const mouseLocal = material.uniforms.uMouseLocal.value as THREE.Vector2;
      mouseLocal.x += (targetLocalX - mouseLocal.x) * 0.12;
      mouseLocal.y += (targetLocalY - mouseLocal.y) * 0.12;
    }

    // Subtle 3D parallax tilt on top of the static incline — skipped for
    // reduced motion, leaving just the permanent static tilt in place.
    const group = groupRef.current;
    if (group && !reducedMotion) {
      const targetRotY = sceneBridge.mouse.x * 0.06;
      const targetRotX = BASE_TILT_X - sceneBridge.mouse.y * 0.03;
      group.rotation.y += (targetRotY - group.rotation.y) * 0.05;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[BASE_TILT_X, 0, 0]} scale={fitScale}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[targetPositions, 3]} />
          <bufferAttribute attach="attributes-aOrigin" args={[originPositions, 3]} />
          <bufferAttribute attach="attributes-aTarget" args={[targetPositions, 3]} />
          <bufferAttribute attach="attributes-aDelay" args={[delays, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={materialRef}
          vertexShader={particlesVertexShader}
          fragmentShader={particlesFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}
