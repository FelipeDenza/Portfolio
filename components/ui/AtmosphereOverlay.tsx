export function AtmosphereOverlay() {
  return (
    <div className="pointer-events-none fixed inset-0 z-(--z-atmosphere) overflow-hidden">
      <div className="atmosphere-grain absolute -inset-1/2 opacity-5 mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--color-void)_130%)] opacity-80" />
    </div>
  );
}
