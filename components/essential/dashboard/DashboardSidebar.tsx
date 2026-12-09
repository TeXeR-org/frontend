'use client';

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeft, Search, X } from "@/components/icons";
import { BrandMarks } from "@/components/BrandMarks"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { ProfileMenu } from "@/components/essential/account/ProfileMenu"
import { UsageSummary } from "./UsageSummary"
import { SearchTrigger } from "@/components/essential/search/SiteSearch"
import { Shortcut } from "@/components/ui/kbd"
import type { ReactNode } from "react"
import { accountMenu, isActive, navGroups, type NavGroup } from "./nav"

interface AppSidebarProps {
  collapsed?: boolean
  /** Collapses the sidebar to its icon rail, and opens it again: in the rail the same button takes the small logo's place on hover or focus, so nothing outside the sidebar moves. */
  onCollapse?: () => void
  /** Opens search (the shell owns the dialog and its Mod+K shortcut). */
  onSearch: () => void
  /** As the phone drawer: full width, a close button in place of collapse, and every link closes it. */
  drawer?: { onClose: () => void }
  /** The navigation; the dashboard's two groups by default. An item's `trailing` shows after its name (a count, a status dot). */
  groups?: NavGroup[]
  /** Whether a link is the current page; the dashboard's rule by default. */
  current?: (pathname: string | null, url: string) => boolean
  /** Where the logo goes, and its name for assistive technology. */
  home?: { href: string; label: string }
  /** A word set after the logo naming the part of the product (the admin panel's "Admin"). */
  tag?: string
  /** The search row's name. */
  searchLabel?: string
  /** What is docked under the navigation; the plan's month at a glance by default, null for nothing. */
  dock?: ReactNode | null
  /** The footer's account button, given whether the sidebar is a rail and how a drawer closes; the site's ProfileMenu by default. */
  account?: (state: { collapsed: boolean; onNavigate?: () => void }) => ReactNode
}

/**
 * The signed-in sidebar, and the admin panel's (with its own groups, a tag after the logo, Jump to for search, nothing docked, and the administrator's account). From the top: the logo and the collapse button; Search; the navigation in groups; the plan's month at a glance; and one account row that opens the account menu.
 *
 * Collapsing must not move anything except the sidebar's own edge. Every row keeps the same padding in both states and starts with a 36px cell for its icon or face, which is exactly the rail's inner width (60px minus 12px on each side), so an icon sits in the same place whether the sidebar is open or closed. Labels are clipped by the shrinking sidebar and fade; group headings keep their height and turn into a short rule; nothing re-centers, so nothing jumps mid-transition.
 */
export function AppSidebar({ collapsed = false, onCollapse, onSearch, drawer, groups = navGroups, current = isActive, home = { href: "/dashboard", label: "TeXeR dashboard" }, tag, searchLabel = "Search", dock, account }: AppSidebarProps) {
  const pathname = usePathname()
  const label = cn("truncate transition-opacity duration-[var(--motion-pane-duration)]", collapsed && "opacity-0")
  const close = drawer?.onClose
  const row = "flex h-[var(--control-height)] w-full items-center rounded-[var(--radius)] type-base font-medium transition-colors"

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "flex h-full flex-col overflow-hidden bg-panel transition-[width] duration-[var(--motion-pane-duration)]",
          drawer ? "w-full" : cn("border-e border-line", collapsed ? "w-[60px]" : "w-[264px]")
        )}
      >
        {/* Logo: the wordmark when open, a small one centered in the rail when closed. Both stay mounted and cross-fade. In the rail, pointing at the small logo (or tabbing to it) shows Expand in its place; a click leaves the logo showing (only keyboard focus hides it), so the header is never empty while the button keeps the focus. */}
        <div className="group/brand relative h-14 shrink-0 border-b border-line">
          <Link href={home.href} aria-label={home.label} onClick={close} className="absolute inset-y-0 start-0 flex items-center">
            <span className={cn("flex h-full items-center gap-2.5 ps-5 transition-opacity duration-[var(--motion-pane-duration)]", collapsed && "pointer-events-none opacity-0")}>
              <BrandMarks.logo className="h-5 w-auto fill-foreground" />
              {tag && <span className="type-base font-medium text-muted-foreground">{tag}</span>}
            </span>
            <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 start-0 flex w-[60px] items-center justify-center transition-opacity duration-[var(--motion-pane-duration)]", !collapsed && "opacity-0", collapsed && onCollapse && !drawer && "group-has-[:focus-visible]/brand:opacity-0 group-hover/brand:opacity-0")}>
              <BrandMarks.logo className="h-3 w-auto fill-foreground" />
            </span>
          </Link>
          {drawer ? (
            <button
              type="button"
              onClick={drawer.onClose}
              aria-label="Close menu"
              className="absolute end-3 top-1/2 flex size-[var(--control-height)] -translate-y-1/2 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              <X aria-hidden className="size-4" />
            </button>
          ) : onCollapse && (
            <Tooltip key={collapsed ? "rail" : "open"}>
              <TooltipTrigger asChild>
                {/* One button for both: at end-3 it sits by the wordmark when open, and in the 60px rail that is the rail's center, where the small logo is. */}
                <button
                  type="button"
                  onClick={onCollapse}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  aria-expanded={!collapsed}
                  className={cn(
                    "absolute end-3 top-1/2 flex size-[var(--control-height)] -translate-y-1/2 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-[opacity,background-color,color] duration-[var(--motion-pane-duration)] hover:bg-surface-hover hover:text-foreground",
                    collapsed && "opacity-0 group-hover/brand:opacity-100 focus-visible:opacity-100"
                  )}
                >
                  <PanelLeft aria-hidden className="size-4 rtl:-scale-x-100" />
                </button>
              </TooltipTrigger>
              <TooltipContent side={collapsed ? "right" : "bottom"} sideOffset={collapsed ? 8 : undefined}>
                {collapsed ? "Expand sidebar" : "Collapse sidebar"}
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Only the navigation scrolls. The plan card and the account button are docked under it, so a scrollbar never takes room from them. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pt-3 pb-2">
          {/* Search: the site's one search row, which opens the search dialog. In the rail its label and keycap fade and its icon stays put; the tooltip names it. */}
          {/* Tooltips stay uncontrolled (switching between controlled and not warns); only the rail renders their content, and each is mounted again when the sidebar opens or closes (its key), so a tooltip a pointer opened over the open sidebar never shows all at once with the others when it closes to the rail. */}
          <Tooltip key={collapsed ? "rail" : "open"}>
            <TooltipTrigger asChild>
              <SearchTrigger label={searchLabel} onOpen={onSearch} collapsed={collapsed} hint={!drawer} />
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" sideOffset={8} className="flex items-center gap-2">
                {searchLabel} <Shortcut keys="Mod+K" />
              </TooltipContent>
            )}
          </Tooltip>

          <nav aria-label="Main" className="mt-4 flex flex-col gap-4">
            {groups.map((group) => (
              <div key={group.id} role="group" aria-labelledby={group.label ? `nav-${group.id}` : undefined} className="flex flex-col gap-0.5">
                {/* The heading keeps its height in the rail, where a short rule stands for it. The rule sits midway between the row above the heading and the row below it (24px and 25px), so the rail's groups are evenly spaced. */}
{group.label && (
                <div className="relative flex h-8 items-end pb-1.5">
                  {/* A group's title starts at its rows' left edge. */}
                  <span id={`nav-${group.id}`} className={cn(label, "type-small font-medium text-muted-foreground")}>
                    {group.label}
                  </span>
                  <span aria-hidden className={cn("absolute top-2 start-2.5 h-px w-4 bg-line transition-opacity duration-[var(--motion-pane-duration)]", !collapsed && "opacity-0")} />
                </div>
                )}
                {group.items.map((item) => {
                  const active = current(pathname, item.url)
                  return (
                    <Tooltip key={`${item.url}-${collapsed ? "rail" : "open"}`}>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.url}
                          onClick={close}
                          aria-current={active ? "page" : undefined}
                          aria-label={collapsed ? item.title : undefined}
                          className={cn(row, active ? "bg-surface-hover text-foreground" : "text-muted-foreground hover:bg-surface-hover/60 hover:text-foreground")}
                        >
                          <span className="grid h-full w-9 shrink-0 place-items-center">
                            <item.icon aria-hidden className="size-4" />
                          </span>
                          <span className={cn(label, "flex-1 pe-3")}>{item.title}</span>
                          {item.trailing && <span className={cn("flex shrink-0 items-center pe-3 transition-opacity duration-[var(--motion-pane-duration)]", collapsed && "opacity-0")}>{item.trailing}</span>}
                        </Link>
                      </TooltipTrigger>
                      {collapsed && (<TooltipContent side="right" sideOffset={8}>
                        {item.title}
                      </TooltipContent>)}
                    </Tooltip>
                  )
                })}
              </div>
            ))}
          </nav>

        </div>

        {/* The plan card, docked between the navigation and the account button. It is clipped, never reflowed, while the sidebar narrows, and fades out of the rail. */}
        {dock !== null && (
          <div className="shrink-0 overflow-hidden px-3 pt-1 pb-3">
            {dock ?? <UsageSummary refreshKey={pathname} hidden={collapsed} onNavigate={close} />}
          </div>
        )}

        {/* The footer keeps its height in the rail, where the button is the 36px face. */}
        <div className="flex h-[73px] shrink-0 items-center border-t border-line p-3">
          {account ? account({ collapsed, onNavigate: close }) : <ProfileMenu collapsed={collapsed} onNavigate={close} destinations={accountMenu.signedIn} signedOutDestinations={accountMenu.signedOut} />}
        </div>
      </aside>
    </TooltipProvider>
  )
}
