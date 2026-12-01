"use client";

import { useEffect, useState, type ComponentType } from "react";
import { useRouter } from "next/navigation";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Shortcut } from "@/components/ui/kbd";
import { Search } from "@/components/icons";
import { adminAPI, type AdminUserRow } from "@/lib/api/admin";
import { Pill, StatusPill, useAdminBase } from "./parts";
import { title } from "./format";

export interface JumpPage {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** Other words that find it ("payments" for Billing). */
  keywords?: string;
}

/**
 * Jump to (⌘K or Ctrl+K anywhere in the panel): any page, or any account by name, email, or id. Pages are matched here; accounts are looked up on the server as the search is typed.
 */
export function AdminJump({ pages, open, onOpenChange }: { pages: readonly JumpPage[]; open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const base = useAdminBase();
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<AdminUserRow[]>([]);
  const [looking, setLooking] = useState(false);

  // A fresh search each time it opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setPeople([]);
    }
  }

  const text = query.trim();
  useEffect(() => {
    if (!open || text.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLooking(true);
      adminAPI
        .users({ search: text, sort: "lastActive", order: "desc", limit: 6 })
        .then((result) => !cancelled && setPeople(result.data))
        .catch(() => !cancelled && setPeople([]))
        .finally(() => !cancelled && setLooking(false));
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, text]);

  const go = (to: string) => {
    onOpenChange(false);
    router.push(`${base}${to}` || "/");
  };

  const lower = text.toLowerCase();
  const matching = pages.filter((p) => !lower || `${p.label} ${p.keywords ?? ""}`.toLowerCase().includes(lower));
  const shownPeople = text.length >= 2 ? people : [];

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Jump to" description="Go to a page, or find an account by name, email, or id." commandProps={{ shouldFilter: false }}>
      <CommandInput value={query} onValueChange={setQuery} placeholder="Go to a page, or find an account" />
      <CommandList>
        <CommandEmpty>{looking ? "Looking…" : text.length >= 2 ? "No page or account matches." : "No page matches."}</CommandEmpty>
        {matching.length > 0 && (
          <CommandGroup heading="Pages">
            {matching.map((p) => (
              <CommandItem key={p.to} value={`page:${p.to}`} onSelect={() => go(p.to)}>
                <p.icon className="text-muted-foreground" />
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {shownPeople.length > 0 && (
          <CommandGroup heading="Accounts">
            {shownPeople.map((u) => (
              <CommandItem key={u.id} value={`user:${u.id}`} onSelect={() => go(`/users/${u.id}`)}>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="flex items-center gap-2 truncate">
                    {u.name}
                    {u.plan !== "free" && <Pill>{title(u.plan)}</Pill>}
                    <StatusPill status={u.status} />
                  </span>
                  <span className="truncate type-small text-muted-foreground">{u.email}</span>
                </span>
                <span className="type-small text-muted-foreground tabular-nums">#{u.id}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}

/** The sidebar's way into Jump to: looks like a search field, and shows its shortcut. */
export function JumpButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="field flex h-9 w-full items-center gap-2 px-2.5 text-start type-base text-muted-foreground transition-colors hover:text-foreground">
      <Search aria-hidden className="size-4 shrink-0" />
      <span className="flex-1 truncate">Jump to</span>
      <Shortcut keys="Mod+K" />
    </button>
  );
}
