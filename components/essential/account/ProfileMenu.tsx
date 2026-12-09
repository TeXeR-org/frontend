"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ChevronDown, CreditCard, KeyRound, LayoutDashboard, LifeBuoy, LogIn, LogOut, Moon, Settings, Sun, User, UserPlus } from "@/components/icons";
import { Avatar } from "@/components/people/Avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { settingsAPI } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const noop = () => () => {};
/* The kit's palettes have no "system": the menu offers light and dark, as the Settings page does. */
const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

const DESTINATIONS = {
  dashboard: { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  // Each lands in its section of Settings, which holds them all; Settings itself opens on Appearance, the preferences most people come for.
  profile: { title: "Profile", href: "/settings/profile", icon: User },
  settings: { title: "Settings", href: "/settings/appearance", icon: Settings },
  ai: { title: "AI", href: "/settings/ai", icon: KeyRound },
  billing: { title: "Billing", href: "/settings/billing", icon: CreditCard },
  help: { title: "Help", href: "/settings/help", icon: LifeBuoy },
} as const;
export type ProfileDestination = keyof typeof DESTINATIONS;


/**
 * The account menu, the one place the site puts who is signed in. Two triggers open the same menu:
 *
 * - The full trigger, for a sidebar's footer: a 48px button on the kit's raised plate (as the kit's ProfileMenu draws it) with the face, the name over the address, and a chevron; the menu opens above it, exactly as wide as the button, so it reads as the button unfolding. With `collapsed` (the sidebar's rail) the same button draws in to a 36px round face and the menu opens beside it.
 * - `compact`, for a header: the face alone in a 36px round button, named by its tooltip; the menu opens under it.
 *
 * The menu: the name and address, the account's pages, the color mode, and Log out. Signed out, the trigger is a placeholder face and the menu offers Log in and Sign up.
 */
export type ProfileLink = { title: string; href: string; icon: (typeof DESTINATIONS)[ProfileDestination]["icon"] };

export function ProfileMenu({ compact = false, collapsed = false, destinations = ["profile", "settings", "ai", "billing", "help"], links, role, onLogout, signedOutDestinations = [], onNavigate, className }: { compact?: boolean; /** The sidebar is closed to its rail: only the face shows. */ collapsed?: boolean; destinations?: ProfileDestination[]; /** Links in place of the account's pages (the admin panel's way back to the site). */ links?: ProfileLink[]; /** A third line under the address (the admin panel's "Root administrator"). */ role?: string; /** Signs out in place of the site's Log out, which goes to /login (a host without one signs out its own way). */ onLogout?: () => void; /** Pages listed under Log in and Sign up while signed out, for pages that need no account. */ signedOutDestinations?: ProfileDestination[]; /** Called when a link in the menu is followed (a drawer closes itself). */ onNavigate?: () => void; className?: string }) {
  const { user, isInitialized, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const current = THEMES.find((t) => t.value === (mounted && resolvedTheme === "light" ? "light" : "dark")) ?? THEMES[1];
  const name = user?.name?.trim() || user?.email || "Account";
  const round = compact || collapsed;

  const changeTheme = (value: string) => {
    setTheme(value);
    // Saved to the account too, as the Settings page does; the change has already applied here.
    if (user) settingsAPI.updateAppearanceSettings({ theme: value }).catch(() => undefined);
  };

  // rr-block: the session recorder (components/essential/site/SessionRecorder) leaves out the person's face, name, and email wherever this menu shows on a public page.
  const face = user ? (
    <span className="rr-block contents">
      <Avatar person={user} size="md" decorative />
    </span>
  ) : isInitialized ? (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-muted-foreground shadow-lit-drop">
      <User className="size-4" />
    </span>
  ) : (
    <Skeleton className="size-8 shrink-0 rounded-full" />
  );

  const trigger = compact ? (
    <Button variant="ghost" size="icon" aria-label="Account menu" className={cn("rounded-full p-0", className)}>
      {face}
    </Button>
  ) : (
    <Button
      variant="secondary"
      aria-label={`Account menu for ${name}`}
      data-collapsed={collapsed || undefined}
      className={cn(
        // The button draws in to the round face when the sidebar closes to its rail: width, height, corners, and plate change together, and the face stays where it was.
        "h-12 w-full min-w-0 justify-start gap-3 overflow-hidden rounded-[var(--radius-popover)] ps-2! pe-3! font-medium transition-[width,height,padding,border-radius,background-color,border-color,box-shadow] duration-[var(--motion-pane-duration)]",
        "data-collapsed:size-9 data-collapsed:rounded-full data-collapsed:border-transparent data-collapsed:bg-transparent data-collapsed:pe-0! data-collapsed:ps-px! data-collapsed:shadow-none data-collapsed:hover:bg-surface-hover",
        className,
      )}
    >
      {face}
      <span className={cn("rr-block flex min-w-0 flex-1 flex-col items-start leading-tight transition-opacity duration-[var(--motion-pane-duration)]", collapsed && "opacity-0")}>
        <span className="max-w-full truncate">{user ? name : isInitialized ? "Account" : ""}</span>
        {user?.name && <span className="max-w-full truncate type-micro font-normal text-muted-foreground">{user.email}</span>}
      </span>
      <ChevronDown className={cn("opacity-50 transition-opacity duration-[var(--motion-pane-duration)]", collapsed && "opacity-0")} />
    </Button>
  );

  return (
    <DropdownMenu>
      {/* Mounted again when the trigger changes shape, so the name's tooltip never carries an open state from the full button to the face alone. */}
      <Tooltip key={round ? "round" : "full"}>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
        </TooltipTrigger>
        {round && (
          <TooltipContent side={collapsed ? "right" : "bottom"} sideOffset={8} className="rr-block">
            {user ? name : "Account"}
          </TooltipContent>
        )}
      </Tooltip>
      <DropdownMenuContent
        side={compact ? "bottom" : collapsed ? "right" : "top"}
        align={compact || collapsed ? "end" : "start"}
        sideOffset={collapsed ? 12 : 6}
        className={cn("p-1", compact || collapsed ? "w-64" : "w-[var(--radix-dropdown-menu-trigger-width)] min-w-50")}
      >
        {/* As the kit's ProfileMenu: the full trigger already carries the name and the address, so only the face alone (or a role to add) repeats them here. */}
        {(round || !user || role) && (
          <>
            <DropdownMenuLabel className="rr-block flex flex-col gap-1 font-normal">
              <span className="truncate type-base font-medium text-foreground">{user ? name : "Welcome to TeXeR"}</span>
              <span className="truncate type-tiny text-muted-foreground">{user ? user.email : "Sign in to open your dashboard"}</span>
              {user && role && <span className="truncate type-tiny text-muted-foreground">{role}</span>}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        {user ? (
          (links ?? destinations.map((id) => DESTINATIONS[id])).map((page) => {
            return (
              <DropdownMenuItem key={page.href} asChild>
                <Link href={page.href} onClick={onNavigate}>
                  <page.icon />
                  {page.title}
                </Link>
              </DropdownMenuItem>
            );
          })
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/login" onClick={onNavigate}>
                <LogIn />
                Log in
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/signup" onClick={onNavigate}>
                <UserPlus />
                Sign up
              </Link>
            </DropdownMenuItem>
            {signedOutDestinations.map((id) => {
              const page = DESTINATIONS[id];
              return (
                <DropdownMenuItem key={id} asChild>
                  <Link href={page.href} onClick={onNavigate}>
                    <page.icon />
                    {page.title}
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <current.icon className="size-4 text-muted-foreground" />
            <span className="flex-1">Theme: {current.label}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-40 p-1">
            <DropdownMenuRadioGroup value={current.value} onValueChange={changeTheme}>
              {THEMES.map((t) => (
                <DropdownMenuRadioItem key={t.value} value={t.value}>
                  {t.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {user && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => (onLogout ? onLogout() : logout())}>
              <LogOut />
              Log out
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
