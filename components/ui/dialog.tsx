"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X as XIcon } from "@razzui/ui/icons";
import { Button as KitButton } from "@razzui/ui/buttons/Button";
import { cn } from "@razzui/ui/lib/utils";

/* The app's Dialog keeps shadcn/ui's Radix parts and draws the kit's Dialog (Modal's plain layout, @razzui/ui/overlays/Modal): one undivided surface on the dialog fill, a 1px line edge, the surface corner, the modal shadow, the title and description at the top, and the actions at the bottom right. The backdrop is the kit's overlay color under its blur. New code uses the kit's Dialog or Modal directly. */

/* The kit's backdrop (dialog::backdrop in kit.css): the overlay color under the overlay blur, fading with its dialog. */
const dialogOverlayClass =
  "fixed inset-0 z-100 bg-(--overlay) backdrop-blur-(--overlay-blur) duration-(--motion-fade-duration) ease-(--motion-ease) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0";

/* The kit's centered dialog motion: it rises from --motion-distance below at 98% and fades in, and sinks and fades out, over --motion-fade-duration. Centering uses the translate property and the motion uses transform, so the two compose. */
const dialogMotionClass =
  "duration-(--motion-fade-duration) ease-(--motion-ease) data-[state=open]:animate-in data-[state=closed]:animate-out [--tw-enter-opacity:0] [--tw-exit-opacity:0] [--tw-enter-scale:0.98] [--tw-exit-scale:0.98] [--tw-enter-translate-y:var(--motion-distance)] [--tw-exit-translate-y:var(--motion-distance)]";

/* The kit's plain dialog surface: the dialog fill, a line edge, the surface corner, the modal shadow, and 20px padding, 440px wide (the kit's sm) inside a 16px margin, and as tall as its content up to the kit's limit (640px or 85% of the window), where it scrolls. */
const dialogContentClass = cn(
  "dialog-surface fixed top-1/2 left-1/2 z-100 flex w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 max-h-[min(40rem,85dvh)] overflow-y-auto rounded-(--radius-surface) border border-line bg-(--dialog-fill) p-5 text-foreground shadow-(--modal-shadow) outline-none sm:max-w-[440px]",
  dialogMotionClass,
);

/* The kit's dialog nudge: a dialog waiting for a decision answers a press outside with a brief swell, which Reduced motion leaves out. */
const dialogNudgeClass = "data-nudge:animate-[modal-nudge_240ms_var(--motion-ease)]! motion-reduced:data-nudge:animate-none!";

const dialogHeaderClass = "flex min-w-0 flex-col gap-1 text-start";
const dialogFooterClass = "flex flex-wrap items-center justify-end gap-2 pt-1";
const dialogTitleClass = "type-large leading-[1.35] font-semibold tracking-[-0.01em]";
const dialogDescriptionClass = "muted type-small";

/* Plays the kit's nudge on a dialog element, restarting it if it is already playing. */
function nudgeDialog(element: HTMLElement | null) {
  if (!element) return;
  delete element.dataset.nudge;
  void element.offsetWidth;
  element.dataset.nudge = "";
  element.addEventListener("animationend", () => delete element.dataset.nudge, { once: true });
}

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn(dialogOverlayClass, className)} {...props} />;
}

/* TeXeR's dialog widths over the kit's 440px: wide for the editor's settings and references, full for a near-whole-screen view. */
const dialogSizeClass = { default: "", wide: "sm:max-w-4xl", full: "w-[95vw] max-w-[95vw] sm:max-w-[95vw]" } as const;

function DialogContent({
  className,
  children,
  showCloseButton = true,
  size = "default",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
  size?: keyof typeof dialogSizeClass;
}) {
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogContentClass, dialogSizeClass[size], showCloseButton && "[&>[data-slot=dialog-header]]:pe-8", className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            {/* The kit's quiet icon button, where the kit's plain dialog puts its close button: 14px from the top and 12px from the end. */}
            <KitButton icon variant="quiet" aria-label="Close" className="absolute top-3.5 end-3 size-8 min-h-8">
              <XIcon />
            </KitButton>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn(dialogHeaderClass, className)} {...props} />;
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-footer" className={cn(dialogFooterClass, className)} {...props} />;
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn(dialogTitleClass, className)} {...props} />;
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn(dialogDescriptionClass, className)} {...props} />;
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  dialogOverlayClass,
  dialogMotionClass,
  dialogContentClass,
  dialogNudgeClass,
  dialogHeaderClass,
  dialogFooterClass,
  dialogTitleClass,
  dialogDescriptionClass,
  nudgeDialog,
};
