/** Ambient "precision instrument" dressing — faint grid lines. The right edge
    belongs to the act LEDs (ActLeds), which replaced the old numbered ruler. */
export function BackgroundGrid() {
  return (
    <div className="pointer-events-none fixed inset-0 z-(--z-atmosphere)" aria-hidden="true">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--color-ink) 1px, transparent 1px), linear-gradient(to bottom, var(--color-ink) 1px, transparent 1px)",
          backgroundSize: "clamp(60px, 8vw, 120px) clamp(60px, 8vw, 120px)",
        }}
      />
    </div>
  );
}
