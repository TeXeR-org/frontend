"use client";

import Link from "next/link";
import { Breadcrumbs as KitBreadcrumbs, type CrumbLink } from "@razzui/ui/navigation/Breadcrumbs";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  /** Omit on the final crumb, which represents the current page. */
  href?: string;
  /** Render in the monospace face, for package and file names. */
  mono?: boolean;
}

const nextLink: CrumbLink = ({ href, className, children }) => (
  <Link href={href} className={className}>
    {children}
  </Link>
);

/** The docs' and the library's trail: the kit's Breadcrumbs, with Next's Link so a climb stays in the app, and package and file names in the monospace face. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return <KitBreadcrumbs className={cn("mb-4", className)} link={nextLink} items={items.map((item) => ({ href: item.href, label: item.mono ? <span className="font-mono">{item.label}</span> : item.label }))} />;
}
