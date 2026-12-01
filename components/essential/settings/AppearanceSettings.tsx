"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useMotion } from "@/hooks/useMotion";
import { Segmented } from "@/components/ui/segmented";
import { useAuth } from "@/lib/auth-context";
import { settingsAPI } from "@/lib/api";

const noopSubscribe = () => () => {};

/** Settings, Appearance: the color mode, saved to the account so every device follows it, and how much the interface moves. */
export function AppearanceSettings() {
  // The kit's palette, through next-themes under its ThemeProvider: "light", or one of the dark palettes.
  const { resolvedTheme, setTheme } = useTheme();
  const { preference: motionPreference, setPreference: setMotionPreference } = useMotion();
  const { isAuthenticated } = useAuth();
  // Avoid hydration mismatch: the saved theme is only known in the browser
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  // Color mode: applies at once, then saves to the account. The kit has no "system" palette, so the choice is light or dark.
  async function handleThemeChange(newTheme: "light" | "dark") {
    setTheme(newTheme);
    if (isAuthenticated) {
      try {
        await settingsAPI.updateAppearanceSettings({ theme: newTheme });
      } catch {
        // Silently fail: theme is already applied locally
      }
    }
  }

  return (
    <div className="divide-y divide-line rounded-[var(--radius-surface)] border border-line bg-card shadow-lit-drop">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p id="color-mode-label" className="type-base font-medium">Color mode</p>
        <Segmented
          label="Color mode"
          labelledBy="color-mode-label"
          value={mounted && resolvedTheme === "light" ? "light" : "dark"}
          onValueChange={handleThemeChange}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="space-y-0.5">
          <p id="motion-label" className="type-base font-medium">Motion</p>
          <p className="type-small text-muted-foreground">
            Reduced keeps brief fades and nothing moves; Off removes animation entirely.
          </p>
        </div>
        <Segmented
          label="Motion"
          labelledBy="motion-label"
          value={motionPreference}
          onValueChange={setMotionPreference}
          options={[
            { value: "system", label: "System" },
            { value: "full", label: "Full" },
            { value: "reduced", label: "Reduced" },
            { value: "off", label: "Off" },
          ]}
        />
      </div>
    </div>
  );
}
