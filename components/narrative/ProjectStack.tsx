"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "@/components/providers";
import { sceneBridge } from "@/components/canvas/sceneBridge";
import { ProjectDemoTrigger } from "./ProjectDemoTrigger";
import { getActRange, projectsData, STEP_COUNT } from "./narrative.data";

/**
 * Port of the Vue Bits <ScrollStack /> card-deck effect (pin + per-card scale
 * + stack offset + depth blur, same parameters), adapted to this site's
 * narrative: the original owns its own scroller and its own Lenis instance,
 * which would fight the page-level Lenis that drives the whole experience —
 * so instead the deck is a fixed overlay whose transforms derive from
 * sceneBridge.scrollProgress. One snap step brings in one card; the deck
 * slides out while HABLEMOS forms.
 *
 * Like the original, transforms are written straight to element styles inside
 * a rAF loop (no React state per frame) with change-thresholds to avoid
 * redundant style writes.
 */

// Vue Bits ScrollStack parameters.
const ITEM_STACK_DISTANCE = 30;
const ITEM_SCALE = 0.03;
const BASE_SCALE = 0.85;
const BLUR_AMOUNT = 1;
// stackPosition — where card tops pin, as a fraction of viewport height.
const STACK_POSITION = 0.18;

interface CardTransform {
  translateY: number;
  scale: number;
  blur: number;
}

const calculateProgress = (value: number, start: number, end: number) => {
  if (value < start) return 0;
  if (value > end) return 1;
  return (value - start) / (end - start);
};

export function ProjectStack() {
  const prefersReducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const cards = cardRefs.current;
    const range = getActRange("experiencia");
    // Card i rests at step (firstCardStep + i); it slides in during the
    // preceding step of scroll, while the EXPERIENCIA word disperses.
    const firstCardStep = range.firstStep + 1;
    const exitStart = range.lastStep;

    const lastTransforms = new Map<number, CardTransform>();
    let lastWrapper = { opacity: -1, translateY: 0, visible: false };

    let frame = requestAnimationFrame(function tick() {
      frame = requestAnimationFrame(tick);
      const y = sceneBridge.scrollProgress * (STEP_COUNT - 1);
      const viewportHeight = window.innerHeight;

      const exitProgress = prefersReducedMotion
        ? y >= exitStart + 0.5
          ? 1
          : 0
        : calculateProgress(y, exitStart, exitStart + 0.9);
      const visible = y > firstCardStep - 1 && exitProgress < 1;

      const wrapperY = Math.round(-exitProgress * viewportHeight * 0.5 * 100) / 100;
      const wrapperOpacity = Math.round((1 - exitProgress) * 1000) / 1000;
      if (
        visible !== lastWrapper.visible ||
        wrapperOpacity !== lastWrapper.opacity ||
        wrapperY !== lastWrapper.translateY
      ) {
        wrapper.style.visibility = visible ? "visible" : "hidden";
        wrapper.style.opacity = String(wrapperOpacity);
        wrapper.style.transform = `translate3d(0, ${wrapperY}px, 0)`;
        lastWrapper = { opacity: wrapperOpacity, translateY: wrapperY, visible };
      }
      if (!visible) return;

      // Original semantics: the "top" card is the last one whose trigger the
      // scroll has passed; everything beneath it picks up depth blur.
      let topCardIndex = -1;
      for (let i = 0; i < cards.length; i++) {
        if (y > firstCardStep + i - 1) topCardIndex = i;
      }

      cards.forEach((card, i) => {
        if (!card) return;
        const restStep = firstCardStep + i;
        const entry = prefersReducedMotion
          ? y >= restStep - 0.5
            ? 1
            : 0
          : calculateProgress(y, restStep - 1, restStep);

        const pinnedOffset = i * ITEM_STACK_DISTANCE;
        const translateY = pinnedOffset + (1 - entry) * viewportHeight * 0.9;
        const targetScale = BASE_SCALE + i * ITEM_SCALE;
        const scale = 1 - entry * (1 - targetScale);
        const blur = i < topCardIndex ? (topCardIndex - i) * BLUR_AMOUNT : 0;

        const next: CardTransform = {
          translateY: Math.round(translateY * 100) / 100,
          scale: Math.round(scale * 1000) / 1000,
          blur: Math.round(blur * 100) / 100,
        };
        const prev = lastTransforms.get(i);
        const hasChanged =
          !prev ||
          Math.abs(prev.translateY - next.translateY) > 0.1 ||
          Math.abs(prev.scale - next.scale) > 0.001 ||
          Math.abs(prev.blur - next.blur) > 0.1;

        if (hasChanged) {
          card.style.transform = `translate3d(-50%, ${next.translateY}px, 0) scale(${next.scale})`;
          card.style.filter = next.blur > 0 ? `blur(${next.blur}px)` : "";
          lastTransforms.set(i, next);
        }
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [prefersReducedMotion]);

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none fixed inset-0 z-(--z-hud)"
      style={{ visibility: "hidden" }}
    >
      {projectsData.map((project, index) => (
        <article
          key={project.code}
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
          className="project-card pointer-events-auto absolute left-1/2 w-[min(88vw,40rem)] rounded-3xl border bg-surface p-6 sm:p-8"
          style={
            {
              top: `${STACK_POSITION * 100}%`,
              transformOrigin: "top center",
              backfaceVisibility: "hidden",
              willChange: "transform, filter",
              transform: "translate3d(-50%, 120vh, 0)",
              "--accent": project.accent,
              "--glow-delay": `${index * -1.8}s`,
            } as CSSProperties
          }
        >
          <span className="text-mono-xs uppercase tracking-[0.3em] text-ink/40">
            N°{project.code} — {project.year} — {project.role}
          </span>
          <h3 className="mt-2 font-display text-display-md" style={{ color: project.accent }}>
            {project.title}
          </h3>
          <p className="mt-4 text-mono-sm text-ink/75">{project.description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="border border-ink/15 px-2 py-0.5 text-mono-xs uppercase tracking-[0.15em] text-ink/60"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-6 text-mono-sm uppercase tracking-[0.2em]">
            {project.link.type === "repo" ? (
              <a
                href={project.link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-ink/80 underline decoration-ink/30 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/80"
              >
                Ver repositorio
                <span aria-hidden="true">→</span>
              </a>
            ) : (
              <ProjectDemoTrigger
                title={project.title}
                code={project.code}
                year={project.year}
                accent={project.accent}
                images={project.link.images}
              />
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
