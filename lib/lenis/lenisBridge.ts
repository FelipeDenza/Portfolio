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
 * Lenis moves — used by modal overlays (project detail, demo gallery) to
 * freeze the narrative underneath. Native/keyboard scrolling is blocked via
 * `overflow: hidden`, applied here too so callers only touch one API.
 *
 * Reference-counted: overlays can nest (the demo gallery opens from inside
 * the project detail dialog), so releasing an inner lock must not unlock an
 * outer one that's still open.
 */
let lockCount = 0;

function applyOverflow() {
  document.documentElement.style.overflow = lockCount > 0 ? "hidden" : "";
}

export const scrollLock = {
  get active() {
    return lockCount > 0;
  },
  acquire() {
    lockCount += 1;
    applyOverflow();
  },
  release() {
    lockCount = Math.max(0, lockCount - 1);
    applyOverflow();
  },
};
