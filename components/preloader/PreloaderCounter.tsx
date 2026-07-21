export function PreloaderCounter({ progress }: { progress: number }) {
  return (
    <span className="font-mono text-mono-xl tabular-nums text-ink">
      {String(progress).padStart(3, "0")}
      <span className="text-ink/50">%</span>
    </span>
  );
}
