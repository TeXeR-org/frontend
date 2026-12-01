import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, History, Keyboard, Lightbulb, Mail } from "@/components/icons";

type HelpLink = { title: string; description: string; href: string; icon: typeof Mail };

const groups: { title: string; links: HelpLink[] }[] = [
  {
    title: "Guides",
    links: [
      { title: "Getting started", description: "Your first project, from a blank page to a PDF.", href: "/docs/getting-started", icon: BookOpen },
      { title: "Keyboard shortcuts", description: "Every shortcut in the editor, on one page.", href: "/docs/keyboard-shortcuts", icon: Keyboard },
      { title: "Troubleshooting", description: "What a compile error means, and how to fix it.", href: "/docs/troubleshooting", icon: Lightbulb },
      { title: "Learn LaTeX", description: "Short lessons, from your first document to fusion trees.", href: "/learn", icon: GraduationCap },
    ],
  },
  {
    title: "From us",
    links: [
      { title: "What's new", description: "Every change to TeXeR, newest first.", href: "/changelog", icon: History },
      { title: "Contact us", description: "Questions, bugs, and ideas all reach a person.", href: "/contact", icon: Mail },
    ],
  },
];

/** Settings, Help: where to read up and how to reach us, as rows in the settings' own bordered groups. */
export function HelpSettings() {
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title} className="flex flex-col gap-2.5">
          <h3 className="type-small font-semibold">{group.title}</h3>
          <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-card">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover/60">
                  <link.icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="type-base font-medium">{link.title}</span>
                    <span className="type-small text-muted-foreground">{link.description}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
