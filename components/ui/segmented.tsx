"use client";

import { Segmented as KitSegmented } from "@razzui/ui/inputs/Segmented";

/**
 * A segmented control: one choice from a few, shown together, drawn by @razzui/ui's Segmented (a recessed tray with the selected segment lifted, one tab stop, arrow keys inside). It keeps TeXeR's interface: onValueChange for the kit's onChange, and an optional label. The kit names the group by its label, so a control whose name is a visible heading passes that heading's words as `label`; `labelledBy` is accepted for the call sites that still pass it and is not used.
 */
export function Segmented<T extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
  /** Accessible name of the group. */
  label?: string;
  labelledBy?: string;
  className?: string;
}) {
  return <KitSegmented value={value} onChange={onValueChange} options={options} label={label ?? ""} className={className} />;
}
