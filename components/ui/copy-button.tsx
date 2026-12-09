"use client";

import { CopyButton as KitCopyButton } from "@razzui/ui/content/CopyButton";
import { cn } from "@/lib/utils";

/**
 * Copy text to the clipboard, drawn by @razzui/ui's CopyButton (its glyph turns to a check, then back; failures say so). It keeps TeXeR's interface: the label is both the accessible name and the word beside the glyph, shown unless showLabel is false.
 */
export function CopyButton({
  text,
  label = "Copy",
  showLabel = true,
  className,
  onCopied,
}: {
  text: string | (() => string);
  /** The word at rest, and the accessible name. */
  label?: string;
  showLabel?: boolean;
  className?: string;
  onCopied?: () => void;
}) {
  return <KitCopyButton text={text} label={label} word={label} showLabel={showLabel} className={className} onCopied={onCopied ? () => onCopied() : undefined} />;
}

/** Two sheets that become a check. */
export function CopyGlyph({ copied, className }: { copied: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-copied={copied || undefined}
      className={cn("copy-glyph size-3.5 shrink-0 overflow-visible", className)}
    >
      <rect data-part="back" x="9" y="9" width="12" height="12" rx="2.5" />
      <path data-part="front" d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
      <path data-part="check" d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
    </svg>
  );
}
