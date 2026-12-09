"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { CheckGlyph } from "@razzui/ui/inputs/Checkbox";

import { cn } from "@/lib/utils";

/* The box of @razzui/ui's Checkbox on Radix's behavior, keyed on Radix's data-state rather than the kit's data-checked: a recessed well at the inset radius that fills with the ink when checked, the kit's drawn check (or a dash while indeterminate), a darker border on hover, the failure border when aria-invalid, and only a border color change on focus. Radix keeps the shadcn/ui API the pages use (checked, onCheckedChange, id, and form fields). */
const box =
  "checkbox peer relative flex size-4 shrink-0 cursor-pointer items-center justify-center p-0 border border-line rounded-(--radius-inset) bg-surface text-background shadow-(--lit-well) transition-[background-color,border-color] duration-(--motion-control-duration) ease-[ease] hover:not-disabled:data-[state=unchecked]:border-[color-mix(in_oklch,var(--line),var(--foreground)_25%)] data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:shadow-none data-[state=indeterminate]:border-foreground data-[state=indeterminate]:bg-foreground data-[state=indeterminate]:shadow-none aria-invalid:data-[state=unchecked]:border-danger focus-visible:outline-none focus-visible:border-[color-mix(in_oklch,var(--focus-field),var(--focus)_40%)]! disabled:cursor-not-allowed disabled:opacity-45";

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={cn(box, className)} {...props}>
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-content-center text-current">
        <CheckGlyph mixed={props.checked === "indeterminate"} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
