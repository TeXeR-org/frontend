"use client";

import type { ComponentProps, ReactNode } from "react";
import { formatShortcut, usePlatform } from "@/lib/keys";
import { cn } from "@/lib/utils";
import { searchTriggerShortcut } from "@razzui/ui/foundations/Shortcut";

/* The keycap, drawn as the kit's (foundations/Shortcut: muted, a hairline edge at the inset radius), centered inline where a key sits beside text. */
export const kbdClass = cn("inline-flex shrink-0 items-center justify-center whitespace-nowrap", searchTriggerShortcut);

/** A key that reads the same everywhere (Esc, ↵, ↑↓). For anything with a modifier, use Shortcut. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn(kbdClass, className)}>{children}</kbd>;
}

/**
 * A shortcut written in the neutral notation ("Mod+K") and shown for the platform in use: "⌘K" on Apple devices, "Ctrl K" elsewhere. Until the browser has said which platform it is, the keycap keeps its place but stays invisible, so nothing flashes and the server's text never differs from the first render.
 */
export function Shortcut({ keys, className, ...rest }: { keys: string; className?: string } & Omit<ComponentProps<"kbd">, "children">) {
  const platform = usePlatform();
  return (
    <kbd {...rest} aria-hidden={platform ? undefined : true} data-platform={platform ?? undefined} className={cn(kbdClass, !platform && "invisible", className)}>
      {formatShortcut(keys, platform ?? "other")}
    </kbd>
  );
}
