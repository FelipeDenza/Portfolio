"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "@/components/providers";

const FINE_POINTER_QUERY = "(pointer: fine)";

function subscribeFinePointer(callback: () => void) {
  const mediaQueryList = window.matchMedia(FINE_POINTER_QUERY);
  mediaQueryList.addEventListener("change", callback);
  return () => mediaQueryList.removeEventListener("change", callback);
}

function getFinePointerSnapshot(): boolean {
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

function getFinePointerServerSnapshot(): boolean {
  return false;
}

/** A small glowing orb that trails the cursor — always the same size, no hover states. */
export function CustomCursor() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hasMovedRef = useRef(false);
  const [hasMoved, setHasMoved] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const enabled = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor-active");

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { ...target };
    let frame = 0;

    const applyPosition = () => {
      const el = wrapperRef.current;
      if (el) el.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        setHasMoved(true);
      }
      if (prefersReducedMotion) {
        current.x = target.x;
        current.y = target.y;
        applyPosition();
      }
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.2;
      current.y += (target.y - current.y) * 0.2;
      applyPosition();
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", handleMove);
    if (!prefersReducedMotion) frame = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", handleMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, prefersReducedMotion]);

  if (!enabled) return null;

  return (
    <div
      ref={wrapperRef}
      className={`pointer-events-none fixed left-0 top-0 z-(--z-overlay) -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${
        hasMoved ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="h-2 w-2 rounded-full bg-ink"
        style={{
          boxShadow:
            "0 0 6px 2px rgba(236, 232, 225, 0.9), 0 0 16px 5px rgba(236, 232, 225, 0.4), 0 0 30px 10px rgba(236, 232, 225, 0.15)",
        }}
      />
    </div>
  );
}
