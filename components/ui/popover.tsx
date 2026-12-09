"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { portalTargetFor } from "@razzui/ui/overlays/Popover";
import { cn } from "@razzui/ui/lib/utils";
import { composeRefs } from "@/lib/compose-refs";

/* The app's Popover keeps shadcn/ui's Radix parts and draws the kit's Popover (@razzui/ui/overlays/Popover): the shared popover surface (.popover-surface: the translucent popover fill under the glass blur, the glass edge, the lifted shadow), the card corner and card padding for a card of content, the popover corner for a flush tray (p-0), and the kit's floating motion, a fade and a slight growth from the trigger's side. It opens 6px from its trigger, aligned to the start, and portals into a containing native dialog as the kit's layers do. */

/* Where a layer anchored at a trigger portals, as the kit decides it (portalTargetFor): the native dialog that holds the trigger, so the layer joins that dialog's top layer, else the fullscreen element that holds it, else the body. The root keeps it; the trigger reports itself through anchor; the root refreshes it on every open, since the trigger may have moved. */
type LayerPortal = {
  container: HTMLElement | null;
  anchor: (node: Element | null) => void;
  refresh: () => void;
};

const LayerPortalContext = React.createContext<LayerPortal>({ container: null, anchor: () => {}, refresh: () => {} });

function useLayerPortalState(): LayerPortal {
  const node = React.useRef<Element | null>(null);
  const [container, setContainer] = React.useState<HTMLElement | null>(null);
  const anchor = React.useCallback((next: Element | null) => {
    if (!next) return;
    node.current = next;
    setContainer(portalTargetFor(next));
  }, []);
  const refresh = React.useCallback(() => setContainer(portalTargetFor(node.current)), []);
  return React.useMemo(() => ({ container, anchor, refresh }), [container, anchor, refresh]);
}

/* A ref for a trigger: it reports the element to the root's portal lookup and hands it to the page's own ref. */
function useAnchorRef<T extends Element>(ref?: React.Ref<T>) {
  const { anchor } = React.useContext(LayerPortalContext);
  return React.useMemo(() => composeRefs<T>(anchor, ref), [anchor, ref]);
}

/* The kit's floating shift on a Radix surface: the surface comes in by half --motion-distance from the trigger's side, as FloatingLayer sets --floating-shift. Each surface also names the transform origin Radix gives it, so it grows from the trigger. */
const floatingShift =
  "[--floating-shift:0_calc(-0.5_*_var(--motion-distance))] data-[side=top]:[--floating-shift:0_calc(0.5_*_var(--motion-distance))] data-[side=left]:[--floating-shift:calc(0.5_*_var(--motion-distance))_0] data-[side=right]:[--floating-shift:calc(-0.5_*_var(--motion-distance))_0]";

function Popover({ onOpenChange, ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const portal = useLayerPortalState();
  return (
    <LayerPortalContext value={portal}>
      <PopoverPrimitive.Root
        data-slot="popover"
        onOpenChange={(next) => {
          if (next) portal.refresh();
          onOpenChange?.(next);
        }}
        {...props}
      />
    </LayerPortalContext>
  );
}

function PopoverTrigger({ ref, ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger ref={useAnchorRef(ref)} data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "start",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const { container } = React.useContext(LayerPortalContext);
  return (
    <PopoverPrimitive.Portal container={container ?? undefined}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "popover-surface z-100 w-72 max-w-(--radix-popover-content-available-width) overflow-y-auto p-(--pad-card) outline-none [--floating-available-height:var(--radix-popover-content-available-height)] motion-reduced:[--floating-scale:1] [&.p-0]:rounded-(--radius-popover)! [&.p-1]:rounded-(--radius-popover)!",
          "[--floating-origin:var(--radix-popover-content-transform-origin)]",
          floatingShift,
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor({ ref, ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor ref={useAnchorRef(ref)} data-slot="popover-anchor" {...props} />;
}

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
  LayerPortalContext,
  useLayerPortalState,
  useAnchorRef,
  floatingShift,
};
