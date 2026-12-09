"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";

/* @razzui/ui's lit Slider on Radix's behavior, so the pages keep shadcn/ui's API (an array value, onValueChange, and several thumbs for a range). The look is the kit's: a 4px recessed well in the field's color, filled in the ink up to the value, and a 14px raised thumb lit like a button whose drop deepens under the pointer and flattens while held. A focused thumb changes only its border color. */
function Slider({ className, defaultValue, value, min = 0, max = 100, ...props }: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const values = React.useMemo(() => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]), [value, defaultValue, min, max]);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex h-6 w-full touch-none items-center select-none data-disabled:cursor-not-allowed data-disabled:opacity-45 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-6 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-[color-mix(in_oklch,var(--background)_70%,var(--surface))] shadow-(--lit-well) data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1"
      >
        <SliderPrimitive.Range data-slot="slider-range" className="absolute rounded-full bg-foreground data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {Array.from({ length: values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className="block size-3.5 shrink-0 cursor-pointer rounded-full border border-[color-mix(in_oklch,var(--line),var(--foreground)_10%)] bg-surface shadow-(--lit-drop) transition-[box-shadow,border-color] duration-(--motion-control-duration) focus-visible:outline-none focus-visible:border-[color-mix(in_oklch,var(--focus-field),var(--focus)_40%)] not-data-disabled:hover:shadow-(--lit-drop-hover) not-data-disabled:active:shadow-(--lit-pressed) data-disabled:pointer-events-none"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
