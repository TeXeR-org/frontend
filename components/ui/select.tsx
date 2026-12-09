"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check as CheckIcon, ChevronDown as ChevronDownIcon, ChevronUp as ChevronUpIcon } from "@razzui/ui/icons";
import { selectChevron, selectGroup, selectItemCheck, selectItemLabel } from "@razzui/ui/pickers/Select";
import { cn } from "@razzui/ui/lib/utils";
import { LayerPortalContext, useAnchorRef, useLayerPortalState } from "@/components/ui/popover";

/* The app's Select keeps shadcn/ui's composable Radix parts and draws the kit's Select (@razzui/ui/pickers/Select), which itself takes a list of options: the trigger is a .control field (the field fill, a line edge that only changes color on hover, focus, and while open, the control height) with the kit's turning chevron, and the list is the kit's popover surface below the trigger, padded at the popover tier, with item-cornered rows, a surface-hover fill when highlighted, a check at the end of the chosen row, small uppercase group labels, and full-width hairline separators. It portals into a containing native dialog as the kit's does. */

function Select({ onOpenChange, ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  const portal = useLayerPortalState();
  return (
    <LayerPortalContext value={portal}>
      <SelectPrimitive.Root
        data-slot="select"
        onOpenChange={(next) => {
          if (next) portal.refresh();
          onOpenChange?.(next);
        }}
        {...props}
      />
    </LayerPortalContext>
  );
}

function SelectGroup({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

function SelectValue({ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ref,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default";
}) {
  return (
    <SelectPrimitive.Trigger
      ref={useAnchorRef(ref)}
      data-slot="select-trigger"
      data-size={size}
      data-control="select"
      data-variant="control"
      className={cn(
        "select-trigger control flex h-(--control-height) w-fit min-w-0 items-center justify-between gap-2 px-3 whitespace-nowrap disabled:cursor-not-allowed data-[size=sm]:h-8 [&[data-placeholder]>[data-slot=select-value]]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:data-[slot=select-value]:flex *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:overflow-hidden *:data-[slot=select-value]:text-ellipsis",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon aria-hidden="true" className={selectChevron} />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  side = "bottom",
  sideOffset = 6,
  collisionPadding = 8,
  align = "start",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const { container } = React.useContext(LayerPortalContext);
  const popper = position === "popper";
  return (
    <SelectPrimitive.Portal container={container ?? undefined}>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          "z-100 flex w-max min-w-(--radix-select-trigger-width) max-w-(--radix-select-content-available-width) flex-col overflow-hidden bg-(--popover) glass text-foreground border border-line rounded-(--radius-popover) shadow-(--popover-shadow) [transform-origin:var(--radix-select-content-transform-origin)] [animation:popover-enter_var(--motion-fade-duration)_var(--motion-ease)] data-[state=closed]:[animation:popover-exit_var(--motion-fade-duration)_var(--motion-ease)_both]",
          !popper && "max-h-(--radix-select-content-available-height)",
          className,
        )}
        position={position}
        side={popper ? side : undefined}
        sideOffset={popper ? sideOffset : undefined}
        collisionPadding={collisionPadding}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport className={cn("flex flex-col gap-0.5 p-(--pad-popover)", popper && "max-h-(--radix-select-content-available-height)")}>
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn("pt-2 pb-1", selectGroup, className)} {...props} />;
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-8 w-full cursor-default select-none items-center gap-2.5 py-1 group/select-item rounded-(--radius-item) type-base outline-none transition-[background-color] duration-(--motion-control-duration) ease-[ease] ps-[max(10px,var(--radius-item))] pe-[calc(max(10px,var(--radius-item))_+_22px)] data-highlighted:bg-surface-hover! data-highlighted:bg-none! data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <span data-slot="select-item-indicator" className={selectItemCheck}>
        <SelectPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" className="size-3.5" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>
        {/* The label row the trigger shows too, as the kit's Select draws it. */}
        <span className={selectItemLabel}>{children}</span>
      </SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("select-separator pointer-events-none -mx-(--pad-popover) my-1 h-0 shrink-0 border-t border-line", className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex h-6 shrink-0 cursor-default items-center justify-center text-muted-foreground bg-(--popover)", className)}
      {...props}
    >
      <ChevronUpIcon aria-hidden="true" className="size-3.5" />
    </SelectPrimitive.ScrollUpButton>
  );
}

function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex h-6 shrink-0 cursor-default items-center justify-center text-muted-foreground bg-(--popover)", className)}
      {...props}
    >
      <ChevronDownIcon aria-hidden="true" className="size-3.5" />
    </SelectPrimitive.ScrollDownButton>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
