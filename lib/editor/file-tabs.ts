/**
 * The editor's open files, as tabs, with the rules every code editor uses.
 *
 * - A single click on a file (in the tree, the outline, a reference) opens it in the **preview** tab: its name is set in italics, and the next file opened that way takes its place. There is at most one.
 * - A double click (on the file or on its tab), pressing Enter on it in the tree, or typing in it **keeps** it open: the tab stops being a preview.
 * - A file opened while it already has a tab just comes to the front.
 * - A new tab opens just after the one in front.
 * - Closing the tab in front brings the tab to its right to the front, or the one to its left when it was last.
 *
 * Pure functions over a small state, so EditorView holds one value and the rules are tested on their own.
 */

export interface FileTabsState {
  /** File ids, in the order the tabs are shown. */
  open: string[];
  /** The one tab that is a preview, if any. */
  preview: string | null;
}

export const NO_TABS: FileTabsState = { open: [], preview: null };

/** Open `id` (bring it to the front if it has a tab). `pin` opens it kept; otherwise it takes the preview tab. `after` is the tab in front, which a new tab is placed after. */
export function openTab(state: FileTabsState, id: string, { pin = false, after }: { pin?: boolean; after?: string | null } = {}): FileTabsState {
  if (state.open.includes(id)) return pin && state.preview === id ? { ...state, preview: null } : state;
  // A preview is replaced where it stands.
  if (!pin && state.preview && state.open.includes(state.preview)) {
    return { open: state.open.map((x) => (x === state.preview ? id : x)), preview: id };
  }
  const at = after ? state.open.indexOf(after) : -1;
  const open = at < 0 ? [...state.open, id] : [...state.open.slice(0, at + 1), id, ...state.open.slice(at + 1)];
  return { open, preview: pin ? state.preview : id };
}

/** Keep a preview tab open. */
export function pinTab(state: FileTabsState, id: string): FileTabsState {
  return state.preview === id ? { ...state, preview: null } : state;
}

/** Close tabs; `active` is the tab in front. Returns the new state and the tab to bring to the front (null when none is left). */
export function closeTabs(state: FileTabsState, ids: readonly string[], active: string | null): { state: FileTabsState; active: string | null } {
  const gone = new Set(ids);
  const open = state.open.filter((x) => !gone.has(x));
  const preview = state.preview && gone.has(state.preview) ? null : state.preview;
  let next = active;
  if (active === null || gone.has(active)) {
    // The nearest survivor to the right of where the front tab was, else the nearest to its left.
    const at = active === null ? -1 : state.open.indexOf(active);
    const right = state.open.slice(at + 1).find((x) => !gone.has(x));
    const left = [...state.open.slice(0, Math.max(at, 0))].reverse().find((x) => !gone.has(x));
    next = right ?? left ?? null;
  }
  return { state: { open, preview }, active: next };
}

/** Move a tab to another place in the strip. */
export function moveTab(state: FileTabsState, id: string, to: number): FileTabsState {
  const from = state.open.indexOf(id);
  if (from < 0) return state;
  const open = state.open.filter((x) => x !== id);
  open.splice(Math.max(0, Math.min(to, open.length)), 0, id);
  return { ...state, open };
}

/** A file's id changed (a new file, saved, swaps its temporary id for the server's). */
export function renameTab(state: FileTabsState, from: string, to: string): FileTabsState {
  if (!state.open.includes(from)) return state;
  return { open: state.open.map((x) => (x === from ? to : x)), preview: state.preview === from ? to : state.preview };
}

/** Drop tabs whose files are gone (deleted here or by someone else, or folders). Returns the same object when nothing changed. */
export function keepExisting(state: FileTabsState, exists: (id: string) => boolean): FileTabsState {
  if (state.open.every(exists) && (state.preview === null || exists(state.preview))) return state;
  const open = state.open.filter(exists);
  return { open, preview: state.preview && exists(state.preview) ? state.preview : null };
}
