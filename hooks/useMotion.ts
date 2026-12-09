"use client";

import { useAppearance } from "@razzui/ui/theme/ThemeProvider";
import type { MotionLevel, MotionPreference } from "@/lib/appearance";

/*
 * The motion level and the stored preference, read from the kit's appearance (ThemeProvider): one setting for TeXeR's own animations and the kit's parts, stored under the kit's key and written to <html data-motion> (the boot script in lib/appearance.ts applies it before paint). A "system" preference follows the operating system while the page is open.
 */
export function useMotion() {
  const { motion, motionPreference, setMotionPreference } = useAppearance();
  const level = motion as MotionLevel;
  return {
    level,
    preference: motionPreference as MotionPreference,
    setPreference: (next: MotionPreference) => setMotionPreference(next),
    animates: level === "full",
  };
}
