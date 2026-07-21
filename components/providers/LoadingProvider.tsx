"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type LoadingPhase = "loading" | "awaiting-enter" | "revealing" | "ready";

interface LoadingContextValue {
  phase: LoadingPhase;
  setPhase: (phase: LoadingPhase) => void;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<LoadingPhase>("loading");
  return (
    <LoadingContext.Provider value={{ phase, setPhase }}>
      {children}
    </LoadingContext.Provider>
  );
}

export function useLoadingPhase(): LoadingContextValue {
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    throw new Error("useLoadingPhase must be used within LoadingProvider");
  }
  return ctx;
}
