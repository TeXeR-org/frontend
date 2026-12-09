import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Badge as KitBadge, badgeClass, type BadgeTone } from "@razzui/ui/feedback/Badge";

import { cn } from "@/lib/utils";

/* The app's Badge, drawn by @razzui/ui's: a 20px chip at the inset radius in 11px semibold type, its tone on an 18% tint of itself. shadcn/ui's variants map onto the kit's tones (default to accent, secondary to neutral, destructive to danger, and outline to neutral on no plate inside a hairline), so every badge in the app takes the kit's look at once; `tone` picks any kit tone or named hue directly and wins over `variant`. New code imports the kit's Badge directly (@razzui/ui/feedback/Badge). */

type Variant = "default" | "secondary" | "destructive" | "outline";

const kitTone: Record<Variant, BadgeTone> = {
  default: "accent",
  secondary: "neutral",
  destructive: "danger",
  outline: "neutral",
};

/* The outline badge drops the neutral plate for a 1px inset hairline, as the kit's own subject badges do; the triple class outweighs the neutral tone's plate. */
const outline = "[&&&]:bg-transparent shadow-[inset_0_0_0_1px_var(--line)] [&&&]:text-foreground";
/* Icons inside sit at 12px, as shadcn/ui's did, and the chip spaces them from the label. */
const layout = "gap-1 [&>svg]:size-3 [&>svg]:shrink-0 [&>svg]:pointer-events-none";

/* The classes alone, for an element that cannot be a Badge; it must also carry data-tone for a tone other than the neutral plate. */
function badgeVariants({ variant = "default", className }: { variant?: Variant | null; className?: string } = {}) {
  return cn("inline-flex h-5 shrink-0 items-center px-1.5", badgeClass, layout, variant === "outline" && outline, className);
}

function Badge({
  className,
  variant = "default",
  tone,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & { variant?: Variant | null; tone?: BadgeTone; asChild?: boolean }) {
  const chosen = tone ?? kitTone[variant ?? "default"];
  const outlined = !tone && variant === "outline";
  if (asChild) {
    return <Slot data-slot="badge" data-tone={chosen} className={badgeVariants({ variant: outlined ? "outline" : null, className })} {...props} />;
  }
  return <KitBadge data-slot="badge" tone={chosen} className={cn(layout, outlined && outline, className)} {...props} />;
}

export { Badge, badgeVariants };
