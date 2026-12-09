"use client";

import { Toaster as KitToaster } from "@razzui/ui/feedback/Toast";

/* TeXeR's toaster is @razzui/ui's, at the top center as before; lib/toast.ts raises the toasts it shows. */
function Toaster() {
  return <KitToaster placement="top" />;
}

export { Toaster };
