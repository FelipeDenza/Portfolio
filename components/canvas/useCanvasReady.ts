"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

type ReadyListener = () => void;

const listeners = new Set<ReadyListener>();
let ready = false;

function markCanvasReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
}

/** Subscribes to the canvas's first rendered frame; fires immediately if already ready. */
export function onCanvasReady(listener: ReadyListener): () => void {
  if (ready) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Call from a component rendered inside PersistentCanvas to flag first-frame render. */
export function useMarkCanvasReadyOnFirstFrame() {
  const hasMarked = useRef(false);
  useFrame(() => {
    if (hasMarked.current) return;
    hasMarked.current = true;
    markCanvasReady();
  });
}
