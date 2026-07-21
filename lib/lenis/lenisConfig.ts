import type { LenisOptions } from "lenis";

/** Tuned so scroll never feels jumpy — long-ish duration, gentle ease-out. */
export const lenisOptions: LenisOptions = {
  duration: 1,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 1,
};
