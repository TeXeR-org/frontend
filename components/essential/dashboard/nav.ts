import type { ReactNode } from "react";
import { BarChart3, BookOpen, FileCode, FileText, FolderOpen, Home, LayoutTemplate, ScrollText } from "@/components/icons";
import { settingsSections } from "@/components/essential/settings/sections";

export type NavItem = { title: string; url: string; icon: typeof Home; /** Shown after the name: a count or a status dot. */ trailing?: ReactNode };
export type NavGroup = { id: string; label: string; items: NavItem[] };

/** The signed-in navigation, in two groups: what you work on, and what you work from. */
export const navGroups: NavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: Home },
      { title: "Projects", url: "/projects", icon: FolderOpen },
      { title: "Snips", url: "/snips", icon: FileCode },
      { title: "PDFs", url: "/pdfs", icon: FileText },
      { title: "Statistics", url: "/statistics", icon: BarChart3 },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    items: [
      { title: "Templates", url: "/templates", icon: LayoutTemplate },
      { title: "Library", url: "/library", icon: BookOpen },
      { title: "Docs", url: "/docs", icon: ScrollText },
    ],
  },
];

/** The sections of Settings, reached from the account menu rather than the navigation; search lists each of them. */
export const accountPages = settingsSections.map((section) => ({ title: section.title, href: section.href, icon: section.icon }));

/** What the sidebar's account menu lists: the account's pages when signed in, and any pages that need no account when signed out (the site has none; the app has its own Settings). */
export const accountMenu: { signedIn: ("profile" | "settings" | "ai" | "billing" | "help")[]; signedOut: ("settings")[] } = {
  signedIn: ["profile", "settings", "ai", "billing", "help"],
  signedOut: [],
};

export const isActive = (pathname: string | null, url: string) => pathname === url || (url !== "/dashboard" && !!pathname?.startsWith(`${url}/`));
