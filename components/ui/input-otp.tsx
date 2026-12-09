"use client";

import * as React from "react";
import { OTPInput, OTPInputContext } from "input-otp";

import { cn } from "@/lib/utils";

/* One-time code cells in the look of @razzui/ui's OtpInput (auth/OtpInput.tsx): each digit its own recessed well at the leaf radius, 16px semibold tabular figures, the active cell marked by its border in the focus color and nothing else, the failure border when aria-invalid, and the kit's short bar between halves. input-otp keeps the behavior and the shadcn/ui API the settings page uses. */
function InputOTP({ className, containerClassName, ...props }: React.ComponentProps<typeof OTPInput> & { containerClassName?: string }) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn("flex items-center gap-2 has-disabled:opacity-60", containerClassName)}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  );
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex items-center gap-1.5", className)} {...props} />;
}

function InputOTPSlot({ index, className, ...props }: React.ComponentProps<"div"> & { index: number }) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex h-12 w-10 items-center justify-center rounded-(--radius) border border-line bg-surface bg-[linear-gradient(_var(--lit-direction),var(--field-top),var(--surface)_80%_)] shadow-(--lit-recessed) text-[16px] font-semibold tabular-nums text-foreground transition-[border-color] duration-(--motion-control-duration) ease-[ease] data-[active=true]:z-10 data-[active=true]:border-[color-mix(in_oklch,var(--focus-field),var(--focus)_40%)] aria-invalid:border-danger data-[active=true]:aria-invalid:border-danger",
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-5 w-px bg-foreground [animation:otp-caret_1s_steps(2,jump-none)_infinite] motion-off:[animation:none]" />
        </div>
      )}
    </div>
  );
}

function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" className={cn("flex items-center", className)} {...props}>
      <span aria-hidden="true" className="mx-1 h-0.5 w-3 shrink-0 rounded-full bg-line" />
    </div>
  );
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
