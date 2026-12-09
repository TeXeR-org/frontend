"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Search as SearchIcon } from "@razzui/ui/icons";
import { searchTriggerShortcut } from "@razzui/ui/foundations/Shortcut";
import { cn } from "@razzui/ui/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/* The app's Command keeps cmdk's composable parts and draws them in the kit's terms. The kit's CommandPalette (@razzui/ui/navigation/CommandPalette) takes a list of items, so CommandDialog copies its look instead: a 760px dialog on the card corner, set 12vh from the top, a 56px search row with a muted 20px glyph over a hairline, 44px rows with the item corner and a surface-hover highlight, and small uppercase group headings. Inline (in a popover or a page), the same parts take the kit's menu rows: 32px rows padded like .menu-item, a 40px search row, and the popover padding. */

/* Whether the parts sit in CommandDialog, which gives them the palette's sizes. */
const PaletteContext = React.createContext(false);

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return <CommandPrimitive data-slot="command" className={cn("flex h-full w-full flex-col overflow-hidden text-foreground", className)} {...props} />;
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = true,
  commandProps,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  /* Passed to the inner command list, as TeXeR's palettes pass their filtering (shouldFilter, filter, loop). */
  commandProps?: React.ComponentProps<typeof Command>;
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn("top-[12vh] translate-y-0 gap-0 overflow-hidden rounded-(--radius-card) p-0 sm:max-w-[760px] max-h-[min(600px,calc(100dvh-24vh))]", className)}
        showCloseButton={showCloseButton}
      >
        <PaletteContext value>
          <Command {...commandProps}>{children}</Command>
        </PaletteContext>
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  const palette = React.useContext(PaletteContext);
  return (
    <div
      data-slot="command-input-wrapper"
      className={cn("flex shrink-0 items-center border-b border-line", palette ? "h-14 gap-3 ps-5 pe-14" : "h-10 gap-2 px-3")}
    >
      <SearchIcon aria-hidden="true" className={cn("muted shrink-0", palette ? "size-5" : "size-4")} />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "h-full min-w-0 flex-1 border-0 bg-transparent text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-45",
          palette ? "type-lead" : "type-small",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  const palette = React.useContext(PaletteContext);
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("scroll-py-1 overflow-x-hidden overflow-y-auto", palette ? "max-h-[452px] px-2 pb-2" : "max-h-[300px]", className)}
      {...props}
    />
  );
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  const palette = React.useContext(PaletteContext);
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("align-center text-muted-foreground", palette ? "px-4 py-10 type-base" : "px-3 py-6 type-small", className)}
      {...props}
    />
  );
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  const palette = React.useContext(PaletteContext);
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden text-foreground [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:[font-size:13px] [&_[cmdk-group-items]]:flex [&_[cmdk-group-items]]:flex-col [&_[cmdk-group-items]]:gap-0.5",
        palette ? "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3" : "p-(--pad-popover) [&_[cmdk-group-heading]]:px-[max(10px,var(--radius-item))] [&_[cmdk-group-heading]]:pt-2",
        className,
      )}
      {...props}
    />
  );
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn("my-1 h-0 shrink-0 border-t border-line", className)} {...props} />;
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  const palette = React.useContext(PaletteContext);
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex cursor-default select-none items-center rounded-(--radius-item) outline-none transition-[background-color] duration-(--motion-control-duration) data-[selected=true]:bg-surface-hover data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground data-[selected=true]:[&_svg:not([class*='text-'])]:text-foreground",
        palette ? "min-h-11 gap-3 px-3 py-1.5 type-base" : "min-h-8 gap-2.5 px-[max(10px,var(--radius-item))] py-1 type-base",
        className,
      )}
      {...props}
    />
  );
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="command-shortcut" className={cn("ms-auto shrink-0", searchTriggerShortcut, className)} {...props} />;
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
