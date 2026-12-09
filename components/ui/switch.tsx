"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";

/* @razzui/ui's Switch (neutral tone, md size, flat look) on Radix's behavior, so the pages keep shadcn/ui's API (checked or defaultChecked, onCheckedChange, and form fields). The classes are the kit's own, keyed on the data-state Radix sets as the kit's are: off, the track is a recessed well like a field; on, it fills with the ink. The thumb is a raised button lit like the kit's, riding in a square slot as tall as the track's inside, so it stays concentric with the track's end in both states. A focused switch shows nothing extra; the kit draws no focus ring. */
const track =
  "peer group/switch relative inline-flex h-(--switch-h) w-(--switch-w) shrink-0 cursor-pointer rounded-full border border-[color-mix(in_oklch,var(--line),var(--foreground)_4%)] bg-surface bg-[linear-gradient(var(--lit-direction),var(--field-top),var(--surface)_80%)] p-0 shadow-(--lit-recessed) [--switch-h:20px] [--switch-w:32px] [--switch-thumb-size:16px] [--switch-on:var(--foreground)] [--switch-thumb-on:var(--background)] [--switch-thumb:var(--muted-foreground)] transition-[background-color,border-color,box-shadow] duration-(--motion-control-duration) ease-(--motion-ease) focus-visible:outline-none not-disabled:hover:border-[color-mix(in_oklch,var(--line),var(--foreground)_15%)] disabled:cursor-not-allowed disabled:opacity-45 data-[state=checked]:border-(--switch-on) data-[state=checked]:bg-(--switch-on) data-[state=checked]:bg-none data-[state=checked]:shadow-none data-[state=checked]:not-disabled:hover:border-[color-mix(in_oklab,var(--switch-on)_90%,var(--background))] data-[state=checked]:not-disabled:hover:bg-[color-mix(in_oklab,var(--switch-on)_90%,var(--background))]";
const slot =
  "pointer-events-none absolute inset-y-0 start-0 flex aspect-square items-center justify-center [transition:inset-inline-start_var(--pane-motion-duration)_var(--motion-ease),translate_var(--pane-motion-duration)_var(--motion-ease)] group-data-[state=checked]/switch:start-full group-data-[state=checked]/switch:-translate-x-full group-data-[state=checked]/switch:rtl:translate-x-full";
const thumb =
  "block size-(--switch-thumb-size) shrink-0 rounded-full bg-(--switch-thumb) bg-[linear-gradient(var(--lit-direction),color-mix(in_oklch,var(--switch-thumb),white_14%),var(--switch-thumb)_85%)] shadow-[var(--lit-raised),var(--lit-drop)] [transition:background-color_var(--motion-control-duration),box-shadow_var(--motion-control-duration)] group-enabled/switch:group-hover/switch:shadow-[var(--lit-raised),var(--lit-drop-hover)] group-enabled/switch:group-active/switch:bg-none group-enabled/switch:group-active/switch:shadow-(--lit-pressed) group-data-[state=checked]/switch:[--switch-thumb:var(--switch-thumb-on)] group-data-[state=checked]/switch:[--lit-key:var(--switch-thumb-key)]! group-data-[state=checked]/switch:[--button-lower-edge:var(--switch-thumb-edge)] group-data-[state=checked]/switch:[--control-shadow:var(--switch-thumb-shadow)] group-data-[state=checked]/switch:shadow-[var(--lit-raised),0_0_2px_var(--control-shadow)] group-data-[state=checked]/switch:group-enabled/switch:group-hover/switch:shadow-[var(--lit-raised),0_0_3px_var(--switch-thumb-shadow-hover)] group-data-[state=checked]/switch:group-enabled/switch:group-active/switch:shadow-(--lit-pressed)";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root data-slot="switch" data-control="switch" className={cn(track, className)} {...props}>
      <span aria-hidden="true" data-part="thumb-slot" className={slot}>
        <SwitchPrimitive.Thumb data-slot="switch-thumb" data-part="thumb" className={thumb} />
      </span>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
