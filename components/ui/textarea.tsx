import * as React from "react";

import { cn } from "@/lib/utils";

/* A multi-line field in @razzui/ui's look: the kit's .control well (its border alone changes color on hover, focus, and aria-invalid), 14px text at a normal line height, and no manual resize grip. It stays a bare textarea that sizes to its content, as shadcn/ui's did, so the pages' rows, heights, and refs keep working; the kit's own Textarea (@razzui/ui/inputs/Textarea) wraps it in a shell and grows between row limits. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      data-control="textarea"
      className={cn(
        "control flex field-sizing-content min-h-16 w-full min-w-0 resize-none px-3 py-2 text-[14px] leading-normal text-foreground placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
