import * as React from "react";
import { Input as KitInput } from "@razzui/ui/inputs/Input";
import { cn } from "@/lib/utils";

/* The app's Input, drawn by @razzui/ui's: the kit's .control well at the kit's control height, whose border alone changes color on hover, focus, and aria-invalid. The props are the native input's, as shadcn/ui's were; new code imports the kit's Input directly (@razzui/ui/inputs/Input). */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <KitInput
      type={type}
      data-slot="input"
      className={cn(
        "placeholder:text-muted-foreground",
        /* A file field's button reads as the kit's plain label, not the browser's gray plate. */
        type === "file" && "py-1.5 file:me-3 file:h-full file:border-0 file:bg-transparent file:font-semibold file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
