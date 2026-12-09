"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@razzui/ui/lib/utils";
import { LayerPortalContext, floatingShift, useAnchorRef, useLayerPortalState } from "@/components/ui/popover";

/* The app's Tooltip keeps shadcn/ui's Radix parts and draws the kit's Tooltip (@razzui/ui/overlays/Tooltip): a small label on the popover fill under the glass blur, a line edge, the popover corner and shadow, tiny type, no arrow, 6px from its trigger, fading and growing in from the trigger's side. It keeps the kit's timing: a 500ms delay, skipped for 300ms after one closes, so moving along a toolbar shows each label at once. It portals into a containing native dialog as the kit's does. */

/* Whether a TooltipProvider is above, so a Tooltip outside one brings its own and a page's provider keeps its delay. */
const ProvidedContext = React.createContext(false);

function TooltipProvider({ delayDuration = 500, skipDelayDuration = 300, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <ProvidedContext value>
      <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />
    </ProvidedContext>
  );
}

function Tooltip({ onOpenChange, ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const provided = React.useContext(ProvidedContext);
  const portal = useLayerPortalState();
  const root = (
    <LayerPortalContext value={portal}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        onOpenChange={(next) => {
          if (next) portal.refresh();
          onOpenChange?.(next);
        }}
        {...props}
      />
    </LayerPortalContext>
  );
  return provided ? root : <TooltipProvider>{root}</TooltipProvider>;
}

function TooltipTrigger({ ref, ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger ref={useAnchorRef(ref)} data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({ className, sideOffset = 6, collisionPadding = 8, children, ...props }: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  const { container } = React.useContext(LayerPortalContext);
  return (
    <TooltipPrimitive.Portal container={container ?? undefined}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-100 flex max-w-60 items-center gap-2 px-2 py-1 type-tiny motion-reduced:[--floating-scale:1] bg-(--popover) glass text-foreground border border-line shadow-(--popover-shadow) [transform-origin:var(--radix-tooltip-content-transform-origin)] [animation:floating-enter_var(--motion-fade-duration)_var(--motion-ease)] data-[state=closed]:[animation:floating-exit_var(--motion-fade-duration)_var(--motion-ease)_forwards] data-[state=closed]:pointer-events-none rounded-(--radius-popover) leading-[1.35] wrap-anywhere",
          floatingShift,
          className,
        )}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
