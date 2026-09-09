"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { AppProviders } from "@/components/providers";
import { AmbientParticles } from "@/components/ui/AmbientParticles";
import { AtmosphereOverlay } from "@/components/ui/AtmosphereOverlay";
import { BackgroundGrid } from "@/components/ui/BackgroundGrid";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { Preloader } from "@/components/preloader/Preloader";
import { NarrativeCaptions } from "@/components/narrative/NarrativeCaptions";
import { NarrativeStack } from "@/components/narrative/NarrativeStack";
import { ProjectStack } from "@/components/narrative/ProjectStack";
import { NarrativeSubjects } from "@/components/narrative/NarrativeSubjects";
import { BackToTop } from "@/components/narrative/BackToTop";
import { ActLeds } from "@/components/narrative/ActLeds";
import { NarrativeContact } from "@/components/narrative/NarrativeContact";

const PersistentCanvas = dynamic(
  () => import("@/components/canvas/PersistentCanvas").then((mod) => mod.PersistentCanvas),
  { ssr: false }
);

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <AppProviders>
      <PersistentCanvas />
      <AmbientParticles />
      <AtmosphereOverlay />
      <BackgroundGrid />
      <div className="relative z-(--z-content)">{children}</div>
      <NarrativeCaptions />
      <NarrativeStack />
      <ProjectStack />
      <NarrativeSubjects />
      <NarrativeContact />
      <BackToTop />
      <ActLeds />
      <Preloader />
      <CustomCursor />
    </AppProviders>
  );
}
