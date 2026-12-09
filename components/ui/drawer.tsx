"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { cn } from "@razzui/ui/lib/utils";

/* The app's Drawer keeps vaul's draggable sheet and draws the kit's Drawer (@razzui/ui/overlays/Drawer): the dialog fill, a line edge on the inner side only, the card corner on the free edge, the modal shadow, the kit's grip on a bottom sheet, and the kit's backdrop. vaul keeps its slide, timed by the kit's --pane-motion-duration and --motion-ease. New code uses the kit's Drawer directly. */

function Drawer({ onOpenChange, open, ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  // Closes the drawer when the viewport grows past the md breakpoint (768px).
  React.useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 768px)");
    if (mq.matches) {
      onOpenChange?.(false);
      return;
    }
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) onOpenChange?.(false);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [open, onOpenChange]);

  return <DrawerPrimitive.Root data-slot="drawer" open={open} onOpenChange={onOpenChange} {...props} />;
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

/* vaul's own stylesheet times its fades and slides at 0.5s; the kit's durations replace them. */
const vaulTiming = "[animation-duration:var(--pane-motion-duration)]! [animation-timing-function:var(--motion-ease)]!";

function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn("fixed inset-0 z-100 bg-(--overlay) backdrop-blur-(--overlay-blur)", vaulTiming, className)}
      {...props}
    />
  );
}

function DrawerContent({ className, children, ...props }: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content dialog-surface fixed z-100 flex h-auto flex-col overflow-hidden border-line bg-(--dialog-fill) text-foreground shadow-(--modal-shadow) outline-none",
          vaulTiming,
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-(--radius-card) data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-(--radius-card) data-[vaul-drawer-direction=bottom]:border-t",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-90 data-[vaul-drawer-direction=right]:max-w-[calc(100vw-32px)] data-[vaul-drawer-direction=right]:rounded-s-(--radius-card) data-[vaul-drawer-direction=right]:border-s",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-90 data-[vaul-drawer-direction=left]:max-w-[calc(100vw-32px)] data-[vaul-drawer-direction=left]:rounded-e-(--radius-card) data-[vaul-drawer-direction=left]:border-e",
          className,
        )}
        {...props}
      >
        {/* The kit's grip, on a bottom sheet's inner edge. */}
        <div aria-hidden="true" className="hidden shrink-0 justify-center pt-3 pb-2 group-data-[vaul-drawer-direction=bottom]/drawer-content:flex">
          <span className="drawer-handle block h-1 w-9 rounded-full bg-[color-mix(in_oklch,var(--muted-foreground)_45%,transparent)]" />
        </div>
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex min-h-12 shrink-0 flex-col justify-center gap-0.5 border-b border-line px-5 py-2 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:text-start",
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex shrink-0 flex-col gap-2 border-t border-line px-4 py-3", className)}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return <DrawerPrimitive.Title data-slot="drawer-title" className={cn("pane-title text-foreground", className)} {...props} />;
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return <DrawerPrimitive.Description data-slot="drawer-description" className={cn("muted type-small", className)} {...props} />;
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
