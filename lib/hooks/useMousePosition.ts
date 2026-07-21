"use client";

import { useEffect, useRef } from "react";

export interface NormalizedMouse {
  /** -1..1, origin at viewport center */
  x: number;
  y: number;
}

/**
 * rAF-throttled, normalized mouse position, delivered via a mutable ref
 * rather than React state so consumers (e.g. useFrame loops) don't force
 * re-renders on every mouse move.
 */
export function useMousePosition() {
  const position = useRef<NormalizedMouse>({ x: 0, y: 0 });

  useEffect(() => {
    let frame = 0;
    let latestEvent: PointerEvent | null = null;

    const applyLatest = () => {
      frame = 0;
      if (!latestEvent) return;
      position.current = {
        x: (latestEvent.clientX / window.innerWidth) * 2 - 1,
        y: (latestEvent.clientY / window.innerHeight) * 2 - 1,
      };
    };

    const handlePointerMove = (event: PointerEvent) => {
      latestEvent = event;
      if (!frame) frame = requestAnimationFrame(applyLatest);
    };

    window.addEventListener("pointermove", handlePointerMove);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return position;
}
