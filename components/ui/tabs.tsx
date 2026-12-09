"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { tabPill } from "@razzui/ui/navigation/Tabs";

import { cn } from "@/lib/utils";

/* Tabs on Radix's behavior in the look of @razzui/ui's TabStrip (tray variant), so the pages keep shadcn/ui's parts: the list is the kit's tray (the surface inside a hairline at the tray's corner), and each trigger is the kit's tab pill, muted until hovered, the chosen one lifted on a tint of the ink. Radix marks the chosen trigger with aria-selected, which is what the kit's pill keys on. Focus shows no ring. */

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-2", className)} {...props} />;
}

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "tray inline-flex h-(--control-height) w-fit max-w-full items-stretch justify-center gap-1 border border-line bg-surface p-(--pad-popover) [--tray-pad:calc(var(--pad-popover)_+_1px)]",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        tabPill,
        "inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap px-3 py-0 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("flex-1 outline-none", className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
