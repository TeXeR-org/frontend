"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check as CheckIcon, ChevronRight as ChevronRightIcon } from "@razzui/ui/icons";
import { cn } from "@razzui/ui/lib/utils";
import { LayerPortalContext, useAnchorRef, useLayerPortalState } from "@/components/ui/popover";

/* The app's DropdownMenu keeps shadcn/ui's composable Radix parts and draws the kit's Menu (@razzui/ui/overlays/Menu), which itself takes a list of items: the .menu-content surface (the popover fill under the glass blur, the glass edge, the popover corner and shadow, the menu entrance), padded at the popover tier, and .menu-item rows (the item corner, a surface-hover fill when highlighted, muted icons that brighten, the danger color for a destructive item), with full-width hairline separators, tiny muted labels and shortcuts, and checks at the end of a row. Like the kit's Menu it is not modal by default, opens 6px from its trigger aligned to the end, and portals into a containing native dialog. */

const menuContentClass = "menu-content z-100 flex w-max min-w-44 max-w-72 flex-col gap-0.5 p-(--pad-popover) outline-none";
const menuItemClass =
  "menu-item relative flex min-h-8 cursor-default select-none items-center gap-2.5 py-1 data-disabled:pointer-events-none data-inset:ps-8! [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
const menuLabelClass = "py-1.5 px-[max(10px,var(--radius-item))] type-tiny text-muted-foreground data-inset:ps-8";
const menuSeparatorClass = "-mx-(--pad-popover) my-1 h-0 shrink-0 border-t border-line";
const menuShortcutClass = "ms-auto text-muted-foreground type-tiny";
const menuCheckClass = "ms-auto flex size-3.5 shrink-0 items-center justify-center text-foreground [&_svg]:size-3.5";

function DropdownMenu({ modal = false, onOpenChange, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  const portal = useLayerPortalState();
  return (
    <LayerPortalContext value={portal}>
      <DropdownMenuPrimitive.Root
        data-slot="dropdown-menu"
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

function DropdownMenuPortal({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  const { container } = React.useContext(LayerPortalContext);
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" container={container ?? undefined} {...props} />;
}

function DropdownMenuTrigger({ ref, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger ref={useAnchorRef(ref)} data-slot="dropdown-menu-trigger" {...props} />;
}

function DropdownMenuContent({
  className,
  align = "end",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPortal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(menuContentClass, "max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto", className)}
        {...props}
      />
    </DropdownMenuPortal>
  );
}

function DropdownMenuGroup({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset || undefined}
      data-variant={variant}
      data-destructive={variant === "destructive" || undefined}
      className={cn(menuItemClass, className)}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({ className, children, checked, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn(menuItemClass, className)} checked={checked} {...props}>
      {children}
      {/* The check keeps its place while unchecked, as the kit's Menu keeps it, so the menu never changes width. */}
      <span className={menuCheckClass}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

function DropdownMenuRadioItem({ className, children, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(menuItemClass, className)} {...props}>
      {children}
      {/* The kit marks the chosen row with the same end check as a checked item. */}
      <span className={menuCheckClass}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
    </DropdownMenuPrimitive.RadioItem>
  );
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean;
}) {
  return <DropdownMenuPrimitive.Label data-slot="dropdown-menu-label" data-inset={inset || undefined} className={cn(menuLabelClass, className)} {...props} />;
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return <DropdownMenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn(menuSeparatorClass, className)} {...props} />;
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="dropdown-menu-shortcut" className={cn(menuShortcutClass, className)} {...props} />;
}

function DropdownMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset || undefined}
      className={cn(menuItemClass, "data-[state=open]:bg-surface-hover", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon aria-hidden="true" className="ms-auto size-3.5 opacity-50 rtl:-scale-x-100" />
    </DropdownMenuPrimitive.SubTrigger>
  );
}

function DropdownMenuSubContent({ className, collisionPadding = 8, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPortal>
      <DropdownMenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        collisionPadding={collisionPadding}
        className={cn(menuContentClass, "max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto", className)}
        {...props}
      />
    </DropdownMenuPortal>
  );
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  menuContentClass,
  menuItemClass,
  menuLabelClass,
  menuSeparatorClass,
  menuShortcutClass,
  menuCheckClass,
};
