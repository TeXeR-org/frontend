"use client";

import type { ReactNode } from "react";
import { Tour as KitTour } from "@razzui/ui/overlays/Tour";

/**
 * A guided tour, drawn by @razzui/ui's Tour: a short run of cards, each pointing at one part of the page while the rest dims behind a spotlight, the card beside what it describes and inside the window. It can always be left: the close button, "Skip", and Escape all end it. TeXeR's interface stays: onClose when the reader leaves early or finishes.
 */
export interface TourStep {
  id: string;
  /** What the step points at: a selector, or a function that finds the element. */
  target?: string | (() => Element | null | undefined);
  title: string;
  content: ReactNode;
  /** Where the card prefers to sit. It moves to another side when this one has no room. */
  side?: "top" | "right" | "bottom" | "left";
}

export function Tour({ steps, open, onClose, onFinish, finishLabel = "Done" }: { steps: TourStep[]; open: boolean; /** The reader left early or finished. */ onClose: () => void; onFinish?: () => void; finishLabel?: string }) {
  const kitSteps = steps.map(({ target, ...step }) => ({ ...step, target: typeof target === "function" ? () => target() ?? null : target }));
  return <KitTour steps={kitSteps} open={open} onOpenChange={(next) => !next && onClose()} onFinish={onFinish} finishLabel={finishLabel} />;
}
