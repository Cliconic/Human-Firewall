"use client";

import { MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { usePreferences } from "@/lib/storage/hooks";

/** Applies accessibility preferences globally (large text, reduced motion). */
export function Providers({ children }: { children: ReactNode }) {
  const { preferences } = usePreferences();
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.largeText = String(preferences.largeText);
    html.dataset.reducedMotion = String(preferences.reducedMotion);
  }, [preferences.largeText, preferences.reducedMotion]);
  return <MotionConfig reducedMotion={preferences.reducedMotion ? "always" : "user"}>{children}</MotionConfig>;
}

/** True when either the OS or the in-app preference asks for reduced motion. */
export function usePrefersReducedMotion(): boolean {
  const { preferences } = usePreferences();
  const os = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return preferences.reducedMotion || Boolean(os);
}
