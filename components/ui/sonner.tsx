"use client";

import { Toaster as KitToaster } from "@thry/ui/feedback/Toast";

/* TeXeR's toaster is @thry/ui's, at the top center as before; lib/toast.ts raises the toasts it shows. */
function Toaster() {
  return <KitToaster placement="top" />;
}

export { Toaster };
