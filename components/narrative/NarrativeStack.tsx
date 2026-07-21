"use client";

import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { useActiveActIndex } from "./useActiveStep";
import { narrativeActs, stackLayers } from "./narrative.data";

const STACK_ACT_INDEX = narrativeActs.findIndex((act) => act.id === "stack");
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The full layered stack as a pill grid, shown while the STACK act owns the
 * viewport — the particle word sits high in the canvas to leave this the
 * center-lower stage of the screen.
 */
export function NarrativeStack() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const activeAct = useActiveActIndex();
  const visible = phase === "ready" && activeAct === STACK_ACT_INDEX;
  const shift = prefersReducedMotion ? 0 : 10;

  const listVariants = {
    hidden: {},
    visible: {
      transition: prefersReducedMotion
        ? {}
        : { delayChildren: 0.1, staggerChildren: 0.03 },
    },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: shift, scale: prefersReducedMotion ? 1 : 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.45, ease: EASE },
    },
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[30%] bottom-[8%] z-(--z-hud) flex items-center justify-center px-(--space-gutter) sm:top-[35%]">
      <AnimatePresence>
        {visible && (
          <motion.div
            variants={listVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -shift, transition: { duration: 0.35, ease: EASE } }}
            className="flex w-full max-w-4xl flex-col gap-4 sm:gap-6"
          >
            <dl className="flex flex-col gap-2.5 sm:gap-3.5">
              {stackLayers.map((layer) => (
                <div
                  key={layer.label}
                  className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-5"
                >
                  <motion.dt
                    variants={itemVariants}
                    className="shrink-0 text-mono-xs uppercase tracking-[0.3em] text-ink/40 sm:w-32 sm:text-right"
                  >
                    {layer.label}
                  </motion.dt>
                  <dd className="flex flex-wrap items-center gap-2 sm:border-l sm:border-ink/10 sm:pl-5">
                    {layer.items.map((item) => {
                      const clickable = Boolean(item.url);
                      const style = clickable
                        ? ({ "--brand": item.color ?? "var(--color-ink)" } as CSSProperties)
                        : undefined;

                      const content = (
                        <>
                          {item.icon && (
                            <span
                              aria-hidden="true"
                              className="flex h-5 w-5 shrink-0 items-center justify-center"
                              style={{ backgroundColor: `${item.color}22` }}
                            >
                              <item.icon size={13} color={item.color} />
                            </span>
                          )}
                          {item.name}
                          {clickable && (
                            <span
                              aria-hidden="true"
                              className="text-ink/25 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-(--brand)"
                            >
                              ↗
                            </span>
                          )}
                        </>
                      );

                      return clickable ? (
                        <motion.a
                          key={item.name}
                          variants={itemVariants}
                          whileHover={{ y: -2, scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          style={style}
                          className="group pointer-events-auto inline-flex cursor-pointer items-center gap-2 border border-ink/15 bg-surface/50 px-2.5 py-1.5 text-mono-xs uppercase tracking-[0.15em] text-ink/65 transition-colors duration-300 hover:border-(--brand)/60 hover:bg-(--brand)/10 hover:text-ink hover:shadow-[0_0_18px_-6px_var(--brand)] sm:px-3"
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ver documentación oficial de ${item.name}`}
                        >
                          {content}
                        </motion.a>
                      ) : (
                        <motion.span
                          key={item.name}
                          variants={itemVariants}
                          className="inline-flex items-center gap-2 border border-dashed border-ink/10 px-2.5 py-1.5 text-mono-xs uppercase tracking-[0.15em] text-ink/35 sm:px-3"
                        >
                          {content}
                        </motion.span>
                      );
                    })}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
