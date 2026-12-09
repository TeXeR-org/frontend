import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Button as KitButton } from "@razzui/ui/buttons/Button";
import { cn } from "@/lib/utils";

/* TeXeR's Button, drawn by @razzui/ui's: the same props the pages already pass (shadcn/ui's variant, size, and asChild), mapped onto the kit's emphases so every button in the app takes the kit's look at once. New code imports the kit's Button directly (@razzui/ui/buttons/Button).

     default      primary   the one action a section leads with
     destructive  primary in the failure tone
     success      primary in the success tone (approving: accepting a change, resolving a thread)
     outline      framed
     secondary    raised    the kit's neutral plate
     ghost        quiet
     link         text only, underlined on hover

   The kit has one control height; the sizes keep only the square of the icon sizes. With asChild the child (a Link) carries the kit's classes and data attributes, which is all the kit's styles key on. */

type Variant = "default" | "destructive" | "success" | "outline" | "secondary" | "ghost" | "link";
type Size = "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg";

const kitVariant = {
  default: "primary",
  destructive: "primary",
  success: "primary",
  outline: "framed",
  secondary: "raised",
  ghost: "quiet",
} as const;

const linkClasses = "inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline [&>svg]:size-4";
const buttonBase = "button inline-flex h-(--control-height) min-h-(--control-height) shrink-0 items-center justify-center gap-2 whitespace-nowrap px-3 [&>svg]:size-4 [&>svg]:shrink-0 [&>span>svg:not([class*='size-'])]:size-4 [&>span>svg]:shrink-0";

/* The classes alone, for an element that cannot be a Button: they give the kit's raised plate (variants other than link need the data attributes a Button or asChild sets). */
function buttonVariants({ variant = "default", size = "default", className }: { variant?: Variant | null; size?: Size | null; className?: string } = {}) {
  if (variant === "link") return cn(linkClasses, className);
  return cn(buttonBase, size?.startsWith("icon") && "w-(--control-height) p-0", className);
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { variant?: Variant | null; size?: Size | null; asChild?: boolean }) {
  const icon = !!size?.startsWith("icon");
  if (variant === "link") {
    const Comp = asChild ? Slot : "button";
    return <Comp data-slot="button" className={cn(linkClasses, className)} {...props} />;
  }
  const emphasis = kitVariant[variant ?? "default"];
  const tone = variant === "destructive" ? "failure" : variant === "success" ? "success" : undefined;
  if (asChild) {
    return <Slot data-slot="button" data-control="button" data-variant={emphasis} data-button-tone={tone} className={buttonVariants({ variant, size, className })} {...props} />;
  }
  return <KitButton data-slot="button" variant={emphasis} tone={tone} icon={icon} className={className} {...props} />;
}

export { Button, buttonVariants };
