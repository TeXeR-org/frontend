import { cn } from "@/lib/utils";

/* How long a placeholder stays invisible before it shows, the kit's loader delay: a load that answers sooner never flashes a skeleton, and one that takes longer shows it in place, so nothing moves. */
export const SKELETON_DELAY_MS = 300;

/* The delay as classes: the breathing (globals.css skeleton-breathe, between half and full strength) starts after the delay, and above it a stepped fade holds the block fully transparent until then. Under Off motion only the delay stays. */
export const skeletonDelay = "[animation:skeleton-breathe_2s_ease-in-out_300ms_infinite_backwards,message-fade-in_300ms_step-end] motion-off:[animation:message-fade-in_300ms_step-end]";

/* The one placeholder block, drawn as Thry's: @razzui/ui's skeleton block (the leaf radius) behind the delay above, filled with a faint tint of the text color, so it reads on a card as well as on the page. It keeps TeXeR's interface: every div prop passes through (a style width, a data attribute). */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("block rounded-(--radius) bg-surface", skeletonDelay, "bg-[color-mix(in_oklch,var(--foreground)_14%,transparent)]", className)}
      {...props}
    />
  );
}

/* A line of text before it arrives: a block in the type of the text it stands for (pass the same type class, such as `type-base`), holding one bar a little shorter than the letters, so a column of these lines up with the text that replaces them. The width is a CSS length ("60%", "14rem"), as TeXeR's pages pass it. */
function SkeletonText({ className, width = "60%" }: { className?: string; width?: string }) {
  return (
    <span className={cn("block", className)} aria-hidden="true">
      <Skeleton className="inline-block h-[0.8em] max-w-full align-middle" style={{ width }} />
    </span>
  );
}

export { Skeleton, SkeletonText };
