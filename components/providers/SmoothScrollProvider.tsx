"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import Snap from "lenis/snap";
import { gsap, ScrollTrigger } from "@/lib/gsap/gsapConfig";
import { lenisOptions } from "@/lib/lenis/lenisConfig";
import { lenisBridge, scrollLock } from "@/lib/lenis/lenisBridge";
import { sceneBridge } from "@/components/canvas/sceneBridge";
import { useReducedMotion } from "./ReducedMotionProvider";
import { useLoadingPhase } from "./LoadingProvider";

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const { phase } = useLoadingPhase();
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const didResetScroll = useRef(false);

  // Wheel notches fired before hydration reach native scrolling (Lenis isn't
  // attached yet to swallow them), leaving the track a few px off while the
  // canvas sits at progress 0. Entering the site re-zeros it — nothing
  // visible depends on the DOM scroll position, so the jump can't be seen.
  useEffect(() => {
    if (phase === "revealing" && window.scrollY !== 0) {
      window.scrollTo(0, 0);
      lenisBridge.instance?.scrollTo(0, { immediate: true });
      sceneBridge.scrollProgress = 0;
    }
  }, [phase]);

  useEffect(() => {
    // The narrative always begins at FELIPE DENZA. The browser's scroll
    // restoration silently puts the page back at a mid-story position on
    // reload while the canvas/counter start from progress 0 — so the first
    // snap would jump from "the start" to wherever the restored scroll sat.
    // Reset once per page load; the preloader overlay hides the jump.
    if (!didResetScroll.current) {
      didResetScroll.current = true;
      window.history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      sceneBridge.scrollProgress = 0;
    }
    // Scroll-hijacking is itself disorienting for motion-sensitive users —
    // fall back to native scroll entirely rather than a "gentler" version.
    // The canvas narrative still needs scroll progress, so feed sceneBridge
    // from native scroll instead of Lenis in that case.
    if (prefersReducedMotion) {
      const syncNativeProgress = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        sceneBridge.scrollProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      };
      syncNativeProgress();
      window.addEventListener("scroll", syncNativeProgress, { passive: true });
      window.addEventListener("resize", syncNativeProgress);
      return () => {
        window.removeEventListener("scroll", syncNativeProgress);
        window.removeEventListener("resize", syncNativeProgress);
      };
    }

    // A single wheel notch should page a whole section immediately, not
    // nudge Lenis's own free-scroll accumulation (which needs several
    // notches to build up enough distance to move anywhere visible). Wheel
    // input is redirected straight to Snap's goTo() below and never reaches
    // Lenis's regular wheel handling; touch keeps the normal continuous
    // drag-then-settle feel.
    let wheelLocked = false;
    // A single flick keeps emitting decaying inertia deltas well past the 1s
    // snap animation (trackpads and free-spin wheels), and paging on those
    // skips a whole act now that acts own a single step. A delta only pages
    // when it reads as fresh intent: a gesture after a real quiet gap, a
    // direction change, or a delta that beats the decaying envelope of the
    // current stream — inertia only ever falls away from its peak, while a
    // deliberate push (or a discrete wheel's equal-strength notches, hence
    // the notch floor) does not. Timing alone can't be trusted: under load
    // the browser delivers one gesture's events hundreds of ms apart.
    const WHEEL_QUIET_GAP_MS = 500;
    const WHEEL_MIN_START = 4;
    const WHEEL_NOTCH_MIN = 40;
    const WHEEL_ENVELOPE_DECAY = 0.95;
    let lastWheelTime = 0;
    let lastWheelSign = 0;
    let wheelEnvelope = 0;
    const snapRef: { current: Snap | null } = { current: null };
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));

    // The section index is recomputed from the live scroll position on every
    // notch, rather than trusting Snap's own internal counter — that counter
    // only advances through next()/previous()/goTo(), so it goes stale the
    // moment scroll happens any other way (the Proyectos index nav's direct
    // lenis.scrollTo() jump, a keyboard Home/End, a scrollbar drag).
    const getCurrentSectionIndex = () => {
      const y = lenis.scroll;
      let index = 0;
      for (let i = 0; i < sections.length; i++) {
        const top = sections[i].getBoundingClientRect().top + window.scrollY;
        if (top <= y + 1) index = i;
      }
      return index;
    };

    const lenis = new Lenis({
      ...lenisOptions,
      virtualScroll: (data) => {
        // A modal overlay or the preloader freezes the narrative — swallow
        // every input (wheel and touch alike) before Lenis gets to move
        // anything; wheel notches during the load would page the story
        // invisibly behind the overlay. touchstart/touchend are left alone:
        // they bracket a tap rather than a drag, and preventDefault on them
        // stops iOS/Android from ever synthesizing the click — which killed
        // taps on the overlay's own controls (Entrar, close buttons, the
        // carousel). touchmove (an actual drag) still gets swallowed below.
        if (scrollLock.active || phaseRef.current !== "ready") {
          const type = data.event.type;
          if (type !== "touchstart" && type !== "touchend" && data.event.cancelable) {
            data.event.preventDefault();
          }
          return false;
        }
        if (!data.event.type.includes("wheel")) return true;
        // Returning false short-circuits Lenis's own handler before it ever
        // reaches its native preventDefault() call, so the browser is left
        // free to natively scroll the page (very visible on sections taller
        // than the viewport) unless we prevent it ourselves right here.
        if (data.event.cancelable) data.event.preventDefault();
        // Track every event (even while locked) so unlocking never compares
        // against a stale envelope.
        const delta = data.deltaY;
        const magnitude = Math.abs(delta);
        const gap = data.event.timeStamp - lastWheelTime;
        lastWheelTime = data.event.timeStamp;
        if (magnitude < 1) return false;
        const fresh = gap > WHEEL_QUIET_GAP_MS && magnitude >= WHEEL_MIN_START;
        const reversed = lastWheelSign !== 0 && Math.sign(delta) !== lastWheelSign;
        const pushing =
          magnitude > wheelEnvelope ||
          (magnitude >= WHEEL_NOTCH_MIN && magnitude >= wheelEnvelope);
        wheelEnvelope =
          fresh || reversed ? magnitude : Math.max(magnitude, wheelEnvelope * WHEEL_ENVELOPE_DECAY);
        lastWheelSign = Math.sign(delta);
        if (wheelLocked) return false;
        if (!fresh && !reversed && !pushing) return false;
        wheelLocked = true;
        const target = getCurrentSectionIndex() + (delta > 0 ? 1 : -1);
        snapRef.current?.goTo(target);
        return false;
      },
    });
    lenisBridge.instance = lenis;
    const syncGsapTicker = (time: number) => lenis.raf(time * 1000);

    gsap.ticker.add(syncGsapTicker);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", () => {
      sceneBridge.scrollProgress = lenis.progress;
      ScrollTrigger.update();
    });

    // Snap through Lenis itself (not native CSS scroll-snap) so paging never
    // fights the smooth-scroll animation the way the old mandatory snap did.
    const snap = new Snap(lenis, {
      type: "mandatory",
      duration: lenisOptions.duration,
      easing: lenisOptions.easing,
      onSnapComplete: () => {
        wheelLocked = false;
      },
    });
    snapRef.current = snap;
    snap.addElements(sections);

    return () => {
      snap.destroy();
      gsap.ticker.remove(syncGsapTicker);
      lenisBridge.instance = null;
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  return <>{children}</>;
}
