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
  const { theme, setTheme } = useTheme();
  const { preference: motionPreference, setPreference: setMotionPreference } = useMotion();
  const { isAuthenticated } = useAuth();
  // Avoid hydration mismatch: the saved theme is only known in the browser
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  // Color mode: applies at once, then saves to the account.
  async function handleThemeChange(newTheme: "system" | "light" | "dark") {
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
          labelledBy="color-mode-label"
          value={(mounted ? theme : "system") as "system" | "light" | "dark"}
          onValueChange={handleThemeChange}
          options={[
            { value: "system", label: "System" },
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
