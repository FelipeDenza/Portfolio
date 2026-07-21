import type Lenis from "lenis";

/**
 * Plain mutable singleton exposing the live Lenis instance (set by
 * SmoothScrollProvider) so other components can call scrollTo() without
 * driving scroll through native APIs, which would fight Lenis's own loop.
 */
export const lenisBridge: { instance: Lenis | null } = {
  instance: null,
};

/**
 * While active, SmoothScrollProvider swallows every wheel/touch input before
 * Lenis moves — used by modal overlays (project detail) to freeze the
 * narrative underneath. Native/keyboard scrolling is blocked separately via
 * `overflow: hidden` by whoever sets this.
 */
export const scrollLock = { active: false };
