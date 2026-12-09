"use client";

import * as React from "react";
import * as ContextMenuPrimitive from "@radix-ui/react-context-menu";
import { Check as CheckIcon, ChevronRight as ChevronRightIcon } from "@razzui/ui/icons";
import { cn } from "@razzui/ui/lib/utils";
import { LayerPortalContext, useAnchorRef, useLayerPortalState } from "@/components/ui/popover";
import { menuCheckClass, menuContentClass, menuItemClass, menuLabelClass, menuSeparatorClass, menuShortcutClass } from "@/components/ui/dropdown-menu";

/* The app's ContextMenu keeps shadcn/ui's composable Radix parts and draws the kit's ContextMenu (@razzui/ui/overlays/ContextMenu), which renders the same menu-* surface and rows as the kit's Menu; it shares them with the app's DropdownMenu. Like the kit's it is not modal by default and portals into a containing native dialog. */

function ContextMenu({ modal = false, onOpenChange, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  const portal = useLayerPortalState();
  return (
    <LayerPortalContext value={portal}>
      <ContextMenuPrimitive.Root
        data-slot="context-menu"
        modal={modal}
        onOpenChange={(next) => {
          if (next) portal.refresh();
          onOpenChange?.(next);
        }}
        {...props}
      />
    </LayerPortalContext>
  );
}

function ContextMenuTrigger({ ref, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return <ContextMenuPrimitive.Trigger ref={useAnchorRef(ref)} data-slot="context-menu-trigger" {...props} />;
}

function ContextMenuGroup({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Group>) {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

function ContextMenuPortal({ ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Portal>) {
  const { container } = React.useContext(LayerPortalContext);
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" container={container ?? undefined} {...props} />;
}

function ContextMenuSub({ ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Sub>) {
  return <ContextMenuPrimitive.Sub data-slot="context-menu-sub" {...props} />;
}

function ContextMenuRadioGroup({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger> & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset || undefined}
      className={cn(menuItemClass, "data-[state=open]:bg-surface-hover", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon aria-hidden="true" className="ms-auto size-3.5 opacity-50 rtl:-scale-x-100" />
    </ContextMenuPrimitive.SubTrigger>
  );
}

function ContextMenuSubContent({ className, collisionPadding = 8, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.SubContent>) {
  return (
    <ContextMenuPortal>
      <ContextMenuPrimitive.SubContent
        data-slot="context-menu-sub-content"
        collisionPadding={collisionPadding}
        className={cn(menuContentClass, "max-h-(--radix-context-menu-content-available-height) overflow-y-auto", className)}
        {...props}
      />
    </ContextMenuPortal>
  );
}

function ContextMenuContent({ className, collisionPadding = 8, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPortal>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        collisionPadding={collisionPadding}
        className={cn(menuContentClass, "max-h-(--radix-context-menu-content-available-height) overflow-y-auto", className)}
        {...props}
      />
    </ContextMenuPortal>
  );
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Item> & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset || undefined}
      data-variant={variant}
      data-destructive={variant === "destructive" || undefined}
      className={cn(menuItemClass, className)}
      {...props}
    />
  );
}

function ContextMenuCheckboxItem({ className, children, checked, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>) {
  return (
    <ContextMenuPrimitive.CheckboxItem data-slot="context-menu-checkbox-item" className={cn(menuItemClass, className)} checked={checked} {...props}>
      {children}
      {/* The check keeps its place while unchecked, as the kit's Menu keeps it, so the menu never changes width. */}
      <span className={menuCheckClass}>
        <ContextMenuPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
    </ContextMenuPrimitive.CheckboxItem>
  );
}

function ContextMenuRadioItem({ className, children, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>) {
  return (
    <ContextMenuPrimitive.RadioItem data-slot="context-menu-radio-item" className={cn(menuItemClass, className)} {...props}>
      {children}
      {/* The kit marks the chosen row with the same end check as a checked item. */}
      <span className={menuCheckClass}>
        <ContextMenuPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
    </ContextMenuPrimitive.RadioItem>
  );
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Label> & {
  inset?: boolean;
}) {
  return <ContextMenuPrimitive.Label data-slot="context-menu-label" data-inset={inset || undefined} className={cn(menuLabelClass, className)} {...props} />;
}

function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return <ContextMenuPrimitive.Separator data-slot="context-menu-separator" className={cn(menuSeparatorClass, className)} {...props} />;
}

function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="context-menu-shortcut" className={cn(menuShortcutClass, className)} {...props} />;
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};
