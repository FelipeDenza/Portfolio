"use client";

import type { ReactNode } from "react";
import { ReducedMotionProvider } from "./ReducedMotionProvider";
import { LoadingProvider } from "./LoadingProvider";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReducedMotionProvider>
      <LoadingProvider>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </LoadingProvider>
    </ReducedMotionProvider>
  );
}

export { useReducedMotion } from "./ReducedMotionProvider";
export { useLoadingPhase } from "./LoadingProvider";
export type { LoadingPhase } from "./LoadingProvider";
