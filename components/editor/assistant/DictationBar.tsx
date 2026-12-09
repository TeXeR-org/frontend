"use client";

import { useEffect, useRef } from "react";
import { Loader } from "@razzui/ui/feedback/Loader";
import type { LevelSource } from "@razzui/ui/lib/voice";
import { useAppearance } from "@razzui/ui/theme/ThemeProvider";
import { LiveWaveform } from "@razzui/ui/voice/LiveWaveform";
import { AlertCircle, Check, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { DictationState } from "@/hooks/useSpeechRecognition";
import { cn } from "@/lib/utils";

/** Minutes and seconds, as a recorder shows them: 0:07, 1:42. */
function elapsed(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** The time since `startedAt`, written into the element twice a second without going through React state. */
function Elapsed({ startedAt }: { startedAt: number | null }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (startedAt === null) return;
    const tick = () => {
      if (el.current) el.current.textContent = elapsed(performance.now() - startedAt);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [startedAt]);
  return (
    <span ref={el} className="w-10 shrink-0 type-base font-medium tabular-nums text-foreground">
      0:00
    </span>
  );
}

/**
 * What the assistant's composer shows in place of its row of controls while a dictation is under way or has just failed: while recording, a red dot, the elapsed time, the kit's live waveform of the microphone (under Full motion, since a waveform that may not move says nothing), Cancel, and Done (stop and transcribe); while transcribing, the kit's spinner, a status line, and Cancel; after a failure, the reason, Try again, and Dismiss. The voice button itself is the kit's VoiceButton.
 */
export function DictationBar({
  state,
  source,
  startedAt,
  error,
  onStop,
  onCancel,
  onRetry,
  onDismiss,
  className,
}: {
  state: DictationState;
  /** The microphone's level while recording (useSpeechRecognition opens it with the stream). */
  source: LevelSource | null;
  startedAt: number | null;
  error: string | null;
  onStop: () => void;
  onCancel: () => void;
  onRetry?: () => void;
  onDismiss: () => void;
  className?: string;
}) {
  const { motion } = useAppearance();
  if (state === "recording" || state === "requesting") {
    const waiting = state === "requesting";
    return (
      <div role="group" aria-label="Dictation" data-state={state} className={cn("flex min-h-[var(--control-height)] min-w-0 flex-1 items-center gap-2", className)}>
        <span aria-hidden className={cn("ms-1 size-2.5 shrink-0 rounded-full bg-danger", waiting ? "opacity-40" : "dictation-dot")} />
        {waiting ? <span className="min-w-0 flex-1 truncate type-base text-muted-foreground">Waiting for the microphone</span> : <Elapsed startedAt={startedAt} />}
        {!waiting && <span className="min-w-0 flex-1">{motion === "full" && source && <LiveWaveform source={source} active height={24} barWidth={2} barGap={2} decorative />}</span>}
        <Button type="button" variant="ghost" size="icon" onClick={onCancel} aria-label="Cancel dictation" title="Cancel: throw the recording away (Escape)" className="text-muted-foreground hover:text-foreground">
          <X aria-hidden className="size-4" />
        </Button>
        <Button type="button" size="sm" onClick={onStop} disabled={waiting} aria-label="Stop and transcribe" title="Stop and transcribe">
          <Check aria-hidden className="size-4" />
          Done
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          {waiting ? "Waiting for the microphone" : "Recording"}
        </span>
      </div>
    );
  }
  if (state === "processing") {
    return (
      <div role="group" aria-label="Dictation" data-state={state} className={cn("flex min-h-[var(--control-height)] min-w-0 flex-1 items-center gap-2", className)}>
        <Loader kind="spinner" size={16} decorative className="ms-1 text-muted-foreground" />
        <span className="assistant-shimmer min-w-0 flex-1 truncate type-base">Transcribing</span>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          Transcribing
        </span>
      </div>
    );
  }
  if (state === "error") {
    return (
      <div role="group" aria-label="Dictation" data-state={state} className={cn("flex min-h-[var(--control-height)] min-w-0 flex-1 items-center gap-2", className)}>
        <AlertCircle aria-hidden className="ms-1 size-4 shrink-0 text-danger" />
        <span className="line-clamp-2 min-w-0 flex-1 type-small text-foreground" title={error ?? undefined}>
          {error ?? "Dictation failed."}
        </span>
        {onRetry && (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
        <Button type="button" variant="ghost" size="icon" onClick={onDismiss} aria-label="Dismiss" title="Dismiss" className="text-muted-foreground hover:text-foreground">
          <X aria-hidden className="size-4" />
        </Button>
        <span className="sr-only" role="alert">
          {error ?? "Dictation failed."}
        </span>
      </div>
    );
  }
  return null;
}
