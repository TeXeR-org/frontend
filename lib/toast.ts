import { dismissToast, toast as kitToast, updateToast, type ToastInput } from "@razzui/ui/feedback/Toast";

/* TeXeR's toasts, drawn by @razzui/ui's Toaster (components/ui/sonner.tsx mounts it at the top). Keeps the call shape the pages used with sonner: toast.success("Saved", { description }), toast.loading("Importing…") whose id a later toast.success(…, { id }) updates in place, and toast.dismiss(id). */
type Id = string | number;
type Options = Omit<ToastInput, "title" | "tone"> & { id?: Id };

/* A caller's id (sonner let a page name its own) to the kit toast it stands for, so a later call with the same id updates that toast instead of stacking a second. */
const kitIds = new Map<Id, number>();

const show =
  (tone: ToastInput["tone"]) =>
  (title: string, options?: Options): Id => {
    const { id, ...rest } = options ?? {};
    const existing = id === undefined ? undefined : kitIds.get(id);
    if (existing !== undefined) {
      updateToast(existing, { title, tone, ...rest });
      return id as Id;
    }
    const kitId = kitToast({ title, tone, ...rest });
    kitIds.set(id ?? kitId, kitId);
    return id ?? kitId;
  };

function dismiss(id?: Id) {
  if (id === undefined) {
    for (const kitId of kitIds.values()) dismissToast(kitId);
    kitIds.clear();
    return;
  }
  const kitId = kitIds.get(id);
  if (kitId !== undefined) dismissToast(kitId);
  kitIds.delete(id);
}

export const toast = Object.assign(show("neutral"), {
  success: show("success"),
  error: show("failure"),
  warning: show("warning"),
  info: show("neutral"),
  message: show("neutral"),
  loading: show("loading"),
  dismiss,
});
