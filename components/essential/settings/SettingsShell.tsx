"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, type ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { PageHeader, SectionHeading } from "@/components/essential/layout/PageHeader";
import { SkeletonText } from "@/components/ui/skeleton";
import { settingsGroups, settingsSectionFor, settingsSections } from "@/components/essential/settings/sections";
import { cn } from "@/lib/utils";

/** The frame around the settings routes, taking the section from the address. */
export function SettingsFrame({ children }: { children: ReactNode }) {
  return <SettingsShell pathname={usePathname()}>{children}</SettingsShell>;
}

/** A rail entry, drawn as the sidebar draws its rows: the chosen one lit, the rest muted until hovered. */
const row = "flex h-[var(--control-height)] shrink-0 items-center gap-2.5 rounded-[var(--radius)] px-2.5 type-base font-medium whitespace-nowrap transition-colors";

/**
 * Every account page in one frame (the kit's SettingsLayout, as pages): the Settings title once, a rail of the sections grouped as Account, Preferences, Plan, and Support, and the chosen section beside it under its own heading. Each section is a page of its own (/settings/profile, /settings/billing, …), so it can be linked to and the browser's back button walks through them. From 48rem of the page's width the rail stands beside the section; narrower, it is one row that scrolls sideways above it.
 */
export function SettingsShell({ pathname, children }: { pathname: string | null; children: ReactNode }) {
  const current = settingsSectionFor(pathname) ?? settingsSections[0];
  const headingId = useId();
  return (
    <Container>
      <div className="flex flex-col gap-8">
        <PageHeader title="Settings" description="Your account, your preferences, your plan, and help, in one place." />
        <div className="flex flex-col gap-6 @min-[48rem]:flex-row @min-[48rem]:items-start @min-[48rem]:gap-10">
          <nav aria-label="Settings" className="-mx-4 shrink-0 overflow-x-auto px-4 scrollbar-hidden @min-[48rem]:mx-0 @min-[48rem]:w-52 @min-[48rem]:overflow-visible @min-[48rem]:px-0">
            <div className="flex w-max gap-1 @min-[48rem]:w-full @min-[48rem]:flex-col @min-[48rem]:gap-5">
              {settingsGroups.map((group) => (
                <div key={group.id} role="group" aria-labelledby={`settings-${group.id}`} className="flex gap-1 @min-[48rem]:flex-col @min-[48rem]:gap-0.5">
                  {/* The group names only show beside the section; in the sideways row they would read as more entries. */}
                  <span id={`settings-${group.id}`} className="sr-only px-2.5 pb-1.5 type-small font-medium text-muted-foreground @min-[48rem]:not-sr-only">
                    {group.label}
                  </span>
                  {group.sections.map((entry) => {
                    const active = entry.id === current.id;
                    return (
                      <Link key={entry.id} href={entry.href} aria-current={active ? "page" : undefined} className={cn(row, active ? "bg-surface-hover text-foreground" : "text-muted-foreground hover:bg-surface-hover/60 hover:text-foreground")}>
                        <entry.icon aria-hidden className="size-4" />
                        {entry.title}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          </nav>
          <section aria-labelledby={headingId} className="flex min-w-0 flex-1 flex-col gap-6">
            <div id={headingId}>
              <SectionHeading title={current.title} description={current.description} />
            </div>
            {children}
          </section>
        </div>
      </div>
    </Container>
  );
}

/** A section that is still loading: cards in the shape most sections have. */
export function SettingsSectionSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-4">
      {["40%", "55%", "32%"].map((width) => (
        <div key={width} className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-card p-4 shadow-lit-drop">
          <SkeletonText className="type-base" width={width} />
          <SkeletonText className="type-small" width="85%" />
          <SkeletonText className="type-small" width="60%" />
        </div>
      ))}
    </div>
  );
}
