/**
 * Plain mutable singleton, not React state — read inside useFrame loops so
 * scroll/mouse tracking never forces a React re-render on every tick.
 */
export interface SceneBridge {
  mouse: { x: number; y: number };
  /** 0–1 overall page progress, fed by SmoothScrollProvider (Lenis or native fallback). */
  scrollProgress: number;
}

export const sceneBridge: SceneBridge = {
  mouse: { x: 0, y: 0 },
  scrollProgress: 0,
};
