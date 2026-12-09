"use client";

import * as React from "react";
import { ThemeProvider as KitThemeProvider } from "@razzui/ui/theme/ThemeProvider";

import { TooltipProvider } from "@/components/ui/tooltip";

/* TeXeR's appearance is @razzui/ui's: the kit's ThemeProvider keeps the palette (data-theme, and data-mode from it, before first paint), the motion setting (data-motion), and the rest of the kit's appearance, which every kit overlay reads. next-themes' useTheme keeps working underneath it. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <KitThemeProvider>
      <TooltipProvider>{children}</TooltipProvider>
    </KitThemeProvider>
  );
}
