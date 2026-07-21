import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const BASE_PATH = "/Portfolio";

// basePath only applies to `next build` (local or CI) — `next dev` keeps
// serving at "/" so localhost:3000 doesn't 404 during everyday dev. Every
// `next build` still produces the real /Portfolio-prefixed output, so a
// local build stays an accurate preview of what GitHub Pages will serve.
export default function config(phase: string): NextConfig {
  const basePath = phase === PHASE_DEVELOPMENT_SERVER ? "" : BASE_PATH;

  return {
    output: "export",
    basePath,
    images: { unoptimized: true },
    // Static <img> references (e.g. narrative.data.ts's Psicovictoria gallery)
    // aren't basePath-aware like next/link — this gives them the same prefix
    // at build time so they don't 404 once served from /Portfolio.
    env: { NEXT_PUBLIC_BASE_PATH: basePath },
  };
}
