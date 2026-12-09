"use client";

import * as React from "react";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import { HOVER_CARD_CLOSE_DELAY, HOVER_CARD_OPEN_DELAY, hoverCardSurface } from "@razzui/ui/overlays/HoverCard";
import { cn } from "@razzui/ui/lib/utils";
import { LayerPortalContext, useAnchorRef, useLayerPortalState } from "@/components/ui/popover";

/* The app's HoverCard keeps shadcn/ui's Radix parts and draws the kit's HoverCard (@razzui/ui/overlays/HoverCard): its surface (hoverCardSurface, the popover fill under the glass blur, a line edge, the popover corner and shadow, the floating motion), 16px padding, 288px wide (the kit's md), 6px from the trigger, aligned to the start, with the kit's timing of one second to open and 150ms to close. It portals into a containing native dialog as the kit's does. */

function HoverCard({
  openDelay = HOVER_CARD_OPEN_DELAY,
  closeDelay = HOVER_CARD_CLOSE_DELAY,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  const portal = useLayerPortalState();
  return (
    <LayerPortalContext value={portal}>
      <HoverCardPrimitive.Root
        data-slot="hover-card"
        openDelay={openDelay}
        closeDelay={closeDelay}
        onOpenChange={(next) => {
          if (next) portal.refresh();
          onOpenChange?.(next);
        }}
        {...props}
      />
    </LayerPortalContext>
  );
}

function HoverCardTrigger({ ref, ...props }: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return <HoverCardPrimitive.Trigger ref={useAnchorRef(ref)} data-slot="hover-card-trigger" {...props} />;
}

function HoverCardContent({
  className,
  align = "start",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  const { container } = React.useContext(LayerPortalContext);
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal" container={container ?? undefined}>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn("z-100 w-72 max-w-(--radix-hover-card-content-available-width) p-4 outline-none", hoverCardSurface, className)}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
