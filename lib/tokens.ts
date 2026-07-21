/**
 * Canonical design token values.
 *
 * Colors here must stay in sync with the `@theme` block in styles/tokens.css —
 * this file exists for code that needs the raw value (e.g. converting to
 * THREE.Color for shader uniforms), CSS owns the source of truth for styling.
 */

export const colors = {
  void: "#050505",
  surface: "#0E0E0E",
  surfaceRaised: "#161616",
  ink: "#ECE8E1",
} as const;

export const zIndex = {
  canvas: 0,
  atmosphere: 10,
  content: 20,
  hud: 30,
  header: 40,
  preloader: 50,
  overlay: 60,
} as const;

export const motion = {
  /** Floor time the preloader stays visible so it never flashes. */
  preloaderMinMs: 2500,
  /** Hard cutoff so the preloader can never hang indefinitely. */
  preloaderTimeoutMs: 6000,
} as const;
