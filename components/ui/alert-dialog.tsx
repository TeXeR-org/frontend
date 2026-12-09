"use client";

import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import { Button as KitButton } from "@razzui/ui/buttons/Button";
import { cn } from "@razzui/ui/lib/utils";
import {
  dialogContentClass,
  dialogDescriptionClass,
  dialogFooterClass,
  dialogHeaderClass,
  dialogNudgeClass,
  dialogOverlayClass,
  dialogTitleClass,
  nudgeDialog,
} from "@/components/ui/dialog";

/* The app's AlertDialog keeps shadcn/ui's Radix parts and draws the kit's ConfirmDialog (@razzui/ui/overlays/Confirm): the kit's plain Dialog surface, waiting for a decision, so a press outside nudges it instead of closing it (Escape still closes it), with a quiet Cancel and a raised confirm button, which turns primary in the failure tone when the page marks it destructive. */

function AlertDialog({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

function AlertDialogTrigger({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

function AlertDialogPortal({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />;
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return <AlertDialogPrimitive.Overlay data-slot="alert-dialog-overlay" className={cn(dialogOverlayClass, className)} {...props} />;
}

function AlertDialogContent({ className, ref, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  const content = React.useRef<HTMLDivElement | null>(null);
  /* Keeps the content element for the nudge and hands it to the page's ref as well. */
  const setContent = React.useCallback(
    (node: HTMLDivElement | null) => {
      content.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return (
    <AlertDialogPortal>
      {/* The overlay covers everything outside the dialog, so a press on it is a press outside, which nudges the dialog. */}
      <AlertDialogOverlay onPointerDown={() => nudgeDialog(content.current)} />
      <AlertDialogPrimitive.Content
        ref={setContent}
        data-slot="alert-dialog-content"
        className={cn(dialogContentClass, dialogNudgeClass, className)}
        {...props}
      />
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn(dialogHeaderClass, className)} {...props} />;
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-footer" className={cn(dialogFooterClass, className)} {...props} />;
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn(dialogTitleClass, className)} {...props} />;
}

function AlertDialogDescription({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn(dialogDescriptionClass, className)} {...props} />;
}

/* shadcn/ui's destructive button classes, which pages pass to mark a destructive confirm; the kit says the same with the failure tone. */
const destructiveClasses = /(^|\s)(hover:)?(bg-destructive(\/\d+)?|text-destructive-foreground)(?=\s|$)/g;

function AlertDialogAction({ className, children, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Action>) {
  const destructive = /(^|\s)bg-destructive(\s|$)/.test(className ?? "");
  return (
    <AlertDialogPrimitive.Action asChild {...props}>
      <KitButton
        data-slot="alert-dialog-action"
        variant={destructive ? "primary" : "raised"}
        tone={destructive ? "failure" : undefined}
        className={destructive ? className?.replace(destructiveClasses, " ").trim() || undefined : className}
      >
        {children}
      </KitButton>
    </AlertDialogPrimitive.Action>
  );
}

function AlertDialogCancel({ className, children, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel asChild {...props}>
      <KitButton data-slot="alert-dialog-cancel" variant="quiet" className={className}>
        {children}
      </KitButton>
    </AlertDialogPrimitive.Cancel>
  );
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
