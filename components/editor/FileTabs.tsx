"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FileTypeIcon } from "@/components/editor/FileTypeIcon";
import { X } from "@/components/icons";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";

export interface FileTab {
  id: string;
  path: string;
}

interface FileTabsProps {
  tabs: readonly FileTab[];
  /** The file in the editor. */
  active: string | null;
  /** The preview tab, set in italics: the next file opened with a single click takes its place. */
  preview: string | null;
  /** The editor's panel is the one in front in its group, so the active file's tab is marked as the dock marks the tab in front. */
  front: boolean;
  onActivate: (id: string) => void;
  /** Keep a preview tab open (a double click on it). */
  onPin: (id: string) => void;
  onClose: (ids: string[]) => void;
  onMove: (id: string, to: number) => void;
  /** The tabs changed width: the dock lays its strip out again (the editor's tab is as wide as its files). */
  onResize: () => void;
  maximized: boolean;
  canMaximize: boolean;
  onToggleMaximized: () => void;
}

const DRAG_THRESHOLD = 4;

const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const folderOf = (path: string) => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "");

/**
 * The editor's dock tab: one tab per open file, as in any code editor.
 *
 * A click brings a file to the front; a double click keeps a preview (italic) tab open; the × or a middle click closes a tab; dragging reorders; the right-click menu closes others, those to the right, or all. When the tabs are wider than the strip, they scroll: the wheel scrolls them sideways while the pointer is over them, and the tab in front is always brought into view.
 *
 * The dock drags a panel by its tab, so a press on a file's tab is kept from it (a file is dragged within the strip, not out of it); the bare strip past the last file still drags the editor panel.
 */
export const FileTabs = memo(function FileTabs({ tabs, active, preview, front, onActivate, onPin, onClose, onMove, onResize, maximized, canMaximize, onToggleMaximized }: FileTabsProps) {
  const strip = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState<{ left: boolean; right: boolean }>({ left: false, right: false });
  const [dragging, setDragging] = useState<string | null>(null);
  const suppressClick = useRef(false);

  // Two open files with one name are told apart by their folders.
  const labels = useMemo(() => {
    const count = new Map<string, number>();
    for (const t of tabs) count.set(nameOf(t.path), (count.get(nameOf(t.path)) ?? 0) + 1);
    return new Map(tabs.map((t) => [t.id, { name: nameOf(t.path), folder: (count.get(nameOf(t.path)) ?? 0) > 1 ? folderOf(t.path) || "/" : "" }]));
  }, [tabs]);

  const measure = () => {
    const el = strip.current;
    if (!el) return;
    const left = el.scrollLeft > 0.5;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 0.5;
    setOverflow((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  };

  // The dock is told when the files' width changes, and the edge fades follow the scroll position.
  useLayoutEffect(() => {
    const el = content.current;
    const box = strip.current;
    if (!el || !box) return;
    const observer = new ResizeObserver(() => {
      onResize();
      measure();
    });
    observer.observe(el);
    observer.observe(box);
    return () => observer.disconnect();
  }, [onResize]);

  // The latest handlers, for the native listeners below (set up once).
  const latest = useRef({ onActivate, onPin, onClose, onMove });
  latest.current = { onActivate, onPin, onClose, onMove };

  // The mouse on a file's tab is handled here, natively, and kept from the dock: its own listeners sit on the dock tab, between this strip and React's root, and would start dragging the whole editor panel. (So these are not React handlers: React would never hear an event stopped here.) Keys and the right-click menu go through React as usual.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const tabOf = (event: Event) => (event.target as Element).closest<HTMLElement>("[data-file-tab]");
    const onClose = (event: Event) => !!(event.target as Element).closest("[data-file-tab-close]");

    const pointerdown = (event: PointerEvent) => {
      const tab = tabOf(event);
      if (!tab) return;
      event.stopPropagation();
      if (event.button === 0 && !onClose(event)) startDrag(event, tab.dataset.fileTab!);
    };
    const mousedown = (event: MouseEvent) => {
      if (!tabOf(event)) return;
      event.stopPropagation();
      if (event.button === 1) event.preventDefault(); // a middle press would start the browser's auto-scroll
    };
    const click = (event: MouseEvent) => {
      const tab = tabOf(event);
      if (!tab) return;
      event.stopPropagation();
      const id = tab.dataset.fileTab!;
      if (onClose(event)) latest.current.onClose([id]);
      else if (!suppressClick.current) latest.current.onActivate(id);
    };
    const dblclick = (event: MouseEvent) => {
      const tab = tabOf(event);
      if (!tab || onClose(event)) return;
      event.stopPropagation();
      latest.current.onPin(tab.dataset.fileTab!);
    };
    const auxclick = (event: MouseEvent) => {
      const tab = tabOf(event);
      if (!tab || event.button !== 1) return;
      event.preventDefault();
      event.stopPropagation();
      latest.current.onClose([tab.dataset.fileTab!]);
    };
    // The wheel scrolls the files sideways, whichever way it turns, and goes no further.
    const wheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      event.stopPropagation();
      el.scrollLeft += event.deltaMode === 1 ? delta * 32 : delta;
    };
    const listeners: [string, EventListener, AddEventListenerOptions?][] = [
      ["pointerdown", pointerdown as EventListener],
      ["mousedown", mousedown as EventListener],
      ["click", click as EventListener],
      ["dblclick", dblclick as EventListener],
      ["auxclick", auxclick as EventListener],
      ["wheel", wheel as EventListener, { passive: false }],
    ];
    for (const [type, fn, options] of listeners) el.addEventListener(type, fn, options);
    return () => {
      for (const [type, fn] of listeners) el.removeEventListener(type, fn);
    };
    // startDrag reads only refs and stable setters, so the listeners are set up once.
  }, []);

  // The tab in front is always in view.
  useLayoutEffect(() => {
    const el = strip.current;
    const tab = active ? el?.querySelector<HTMLElement>(`[data-file-tab="${CSS.escape(active)}"]`) : null;
    if (!el || !tab) return;
    const left = tab.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < el.scrollLeft) el.scrollLeft = left;
    else if (right > el.scrollLeft + el.clientWidth) el.scrollLeft = right - el.clientWidth;
    measure();
  }, [active, tabs]);

  // Dragging a tab along the strip moves it to where the pointer is, as it goes.
  function startDrag(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    const startX = event.clientX;
    let moved = false;
    const onMovePointer = (e: PointerEvent) => {
      if (!moved && Math.abs(e.clientX - startX) < DRAG_THRESHOLD) return;
      if (!moved) {
        moved = true;
        setDragging(id);
      }
      const el = strip.current;
      if (!el) return;
      // Auto-scroll near the ends while dragging.
      const box = el.getBoundingClientRect();
      if (e.clientX < box.left + 24) el.scrollLeft -= 12;
      else if (e.clientX > box.right - 24) el.scrollLeft += 12;
      const others = Array.from(el.querySelectorAll<HTMLElement>("[data-file-tab]")).filter((t) => t.dataset.fileTab !== id);
      let to = others.length;
      for (let i = 0; i < others.length; i++) {
        const r = others[i].getBoundingClientRect();
        if (e.clientX < r.left + r.width / 2) {
          to = i;
          break;
        }
      }
      latest.current.onMove(id, to);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMovePointer);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (moved) {
        suppressClick.current = true;
        setDragging(null);
        setTimeout(() => (suppressClick.current = false), 0);
      }
    };
    window.addEventListener("pointermove", onMovePointer);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  const ids = tabs.map((t) => t.id);
  const closeOthers = (id: string) => onClose(ids.filter((x) => x !== id));
  const closeRight = (id: string) => onClose(ids.slice(ids.indexOf(id) + 1));

  return (
    <div className="file-tabs flex h-full w-full min-w-0 items-stretch" data-file-tabs>
      <div
        ref={strip}
        onScroll={measure}
        role="tablist"
        aria-label="Open files"
        className="file-tabs-strip scrollbar-hidden flex h-full min-w-0 overflow-x-auto overflow-y-hidden"
        data-fade-left={overflow.left || undefined}
        data-fade-right={overflow.right || undefined}
      >
        <div ref={content} data-file-tabs-content className="flex h-full w-max items-stretch">
          {tabs.length === 0 && <span className="flex h-full items-center px-3.5 type-base text-muted-foreground">Editor</span>}
          {tabs.map((tab) => {
            const label = labels.get(tab.id)!;
            const isActive = tab.id === active;
            const isPreview = tab.id === preview;
            return (
              <ContextMenu key={tab.id}>
                <ContextMenuTrigger asChild>
                  <div
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    data-file-tab={tab.id}
                    data-active={isActive || undefined}
                    data-front={(isActive && front) || undefined}
                    data-dragging={dragging === tab.id || undefined}
                    title={isPreview ? `${tab.path} (preview: double-click to keep it open)` : tab.path}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onPin(tab.id);
                      else if (e.key === "Delete") onClose([tab.id]);
                      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                        const next = ids[ids.indexOf(tab.id) + (e.key === "ArrowRight" ? 1 : -1)];
                        if (next) {
                          onActivate(next);
                          requestAnimationFrame(() => strip.current?.querySelector<HTMLElement>(`[data-file-tab="${CSS.escape(next)}"]`)?.focus());
                        }
                      }
                    }}
                    className="file-tab group/tab relative flex h-full max-w-64 shrink-0 cursor-pointer select-none items-center gap-1.5 pl-3 pr-1.5 type-base text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:shadow-[inset_0_0_0_2px_var(--focus)] data-[active]:text-foreground data-[front]:bg-panel data-[front]:shadow-[inset_0_2px_0_var(--foreground)] data-[dragging]:opacity-70"
                  >
                    <FileTypeIcon filename={tab.path} className="size-4 shrink-0" />
                    <span className={cn("truncate", isPreview && "italic")}>{label.name}</span>
                    {label.folder && <span className="truncate type-small text-muted-foreground">{label.folder}</span>}
                    <button
                      type="button"
                      data-file-tab-close
                      tabIndex={-1}
                      aria-label={`Close ${label.name}`}
                      className="ml-0.5 grid size-5 shrink-0 place-items-center rounded-inset text-muted-foreground opacity-0 transition-opacity hover:bg-surface-hover hover:text-foreground focus-visible:opacity-100 group-hover/tab:opacity-100 group-data-[active]/tab:opacity-100"
                    >
                      <X aria-hidden className="size-3.5" />
                    </button>
                  </div>
                </ContextMenuTrigger>
                <ContextMenuContent className="w-52">
                  <ContextMenuItem onClick={() => onClose([tab.id])}>Close</ContextMenuItem>
                  <ContextMenuItem disabled={tabs.length < 2} onClick={() => closeOthers(tab.id)}>
                    Close others
                  </ContextMenuItem>
                  <ContextMenuItem disabled={ids.indexOf(tab.id) === ids.length - 1} onClick={() => closeRight(tab.id)}>
                    Close to the right
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => onClose(ids)}>Close all</ContextMenuItem>
                  {isPreview && (
                    <>
                      <ContextMenuSeparator />
                      <ContextMenuItem onClick={() => onPin(tab.id)}>Keep open</ContextMenuItem>
                    </>
                  )}
                  <ContextMenuSeparator />
                  <ContextMenuItem disabled={!canMaximize} onClick={onToggleMaximized}>
                    {maximized ? "Restore size" : "Maximize"}
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            );
          })}
        </div>
      </div>
    </div>
  );
});
