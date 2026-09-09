"use client";

import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLoadingPhase, useReducedMotion } from "@/components/providers";
import { useActiveStep } from "./useActiveStep";
import { actIndexForStep, getActRange, narrativeActs, subjectLevels, type Subject } from "./narrative.data";

const MATERIAS_ACT_INDEX = narrativeActs.findIndex((act) => act.id === "materias");
const MATERIAS_RANGE = getActRange("materias");
const EASE = [0.16, 1, 0.3, 1] as const;

// Soft, muted tones — distinct from the saturated per-project accents so the
// status read stays calm across a whole grid of cards at once.
const STATUS_ACCENT = {
  aprobada: "#8FBF9B",
  firmada: "#8FBF9B",
  cursando: "#AC93CF",
} as const satisfies Record<NonNullable<Subject["status"]>, string>;

/**
 * Plan de estudio, one level per scroll step (no nav UI — advancing through
 * NIVEL 1..5 is just the site's normal one-notch-per-step scrolling). The
 * MATERIAS word holds across every one of the act's steps while the level
 * grid below it crossfades.
 */
export function NarrativeSubjects() {
  const { phase } = useLoadingPhase();
  const prefersReducedMotion = useReducedMotion();
  const step = useActiveStep();
  const activeAct = actIndexForStep(step);
  const visible = phase === "ready" && activeAct === MATERIAS_ACT_INDEX;
  const shift = prefersReducedMotion ? 0 : 10;

  const levelIndex = Math.min(
    subjectLevels.length - 1,
    Math.max(0, step - MATERIAS_RANGE.firstStep)
  );
  const level = subjectLevels[levelIndex];
  const core = level.subjects.filter((subject) => !subject.elective);
  const electives = level.subjects.filter((subject) => subject.elective);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[30%] bottom-[8%] z-(--z-hud) flex justify-center px-(--space-gutter) sm:top-[35%]">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: shift }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -shift, transition: { duration: 0.35, ease: EASE } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="pointer-events-auto flex w-full max-w-4xl flex-col items-center gap-6"
          >
            <div className="flex items-center gap-6">
              <LegendItem color={STATUS_ACCENT.aprobada} label="Aprobada / Firmada" />
              <LegendItem color={STATUS_ACCENT.cursando} label="Cursando" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={level.level}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="flex w-full flex-col gap-3"
              >
                <span className="text-center text-mono-xs uppercase tracking-[0.3em] text-ink/40">
                  Nivel {level.level}
                </span>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {core.map((subject) => (
                    <SubjectCard key={subject.code} subject={subject} />
                  ))}
                </div>
                {electives.length > 0 && (
                  <>
                    <span className="mt-2 text-center text-mono-xs uppercase tracking-[0.3em] text-ink/40">
                      Electivas
                    </span>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {electives.map((subject) => (
                        <SubjectCard key={subject.code} subject={subject} />
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}99` }}
      />
      <span className="text-mono-xs uppercase tracking-[0.2em] text-ink/50">{label}</span>
    </div>
  );
}

function SubjectCard({ subject }: { subject: Subject }) {
  const accent = subject.status ? STATUS_ACCENT[subject.status] : undefined;
  const glowing = subject.status === "aprobada" || subject.status === "firmada";
  // Derived from the code so the many simultaneous glow rings de-sync
  // without threading a global index through two nested .map() calls.
  const glowDelay = accent ? (Number.parseInt(subject.code, 10) % 7) * -1 : 0;

  return (
    // Glow ring lives on this unclipped wrapper — the inner box below clips
    // its own content for the hover fade, which would also clip the ring.
    <div
      className={`group relative h-24 ${glowing ? "subject-glow" : ""}`}
      style={accent ? ({ "--accent": accent, "--glow-delay": `${glowDelay}s` } as CSSProperties) : undefined}
    >
      <div
        className="absolute inset-0 overflow-hidden border border-ink/15 bg-surface/50 transition-colors duration-300 hover:border-ink/30"
        style={accent ? { borderColor: `${accent}66` } : undefined}
      >
        <div className="absolute inset-0 flex flex-col justify-center gap-1 px-3 py-2 opacity-100 transition-opacity duration-300 group-hover:opacity-0">
          <span className="text-mono-xs text-ink/30">{subject.code}</span>
          <span
            className="text-mono-sm uppercase leading-snug tracking-[0.04em] text-ink/80"
            style={accent ? { color: accent } : undefined}
          >
            {subject.name}
          </span>
        </div>
        <div className="absolute inset-0 flex items-center px-3 py-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <p className="text-mono-xs leading-snug text-ink/60">{subject.description}</p>
        </div>
      </div>
    </div>
  );
}
