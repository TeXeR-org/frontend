"use client";

import { Suspense, createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { BrandMarks } from "@/components/BrandMarks";
import { ChevronUp, CreditCard, ExternalLink, FileStack, Globe, HardDrive, KeyRound, LayoutDashboard, LogOut, Mail, Monitor, Moon, ScrollText, Search, Server, Sparkles, Sun, Terminal, Users } from "@/components/icons";
import { Avatar } from "@/components/people/Avatar";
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
import { AuthCard, authInput } from "@/components/essential/auth/AuthFrame";
import { VerificationModal } from "@/components/essential/auth/OTPModal";
import { ModeToggle } from "@/components/essential/layout/ModeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_URL, ApiError, apiFetch } from "@/lib/api";
import { adminAPI, type AdminMe } from "@/lib/api/admin";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { AdminLink, useAdminBase, useAdminData, useSiteHome } from "./parts";
import { AdminJump, JumpButton, type JumpPage } from "./AdminJump";
import { LoadingScreen } from "@/components/essential/status/LoadingScreen";
import { StatusPage } from "@/components/essential/status/StatusPage";

type NavItem = JumpPage & { signal?: "health" | "email" | "compiling" };

/** The panel's pages, grouped by what an operator comes to do: look at people, at money, at what the product holds, or at how it is running. */
const NAV: { label: string | null; items: NavItem[] }[] = [
  { label: null, items: [{ to: "", label: "Overview", icon: LayoutDashboard, keywords: "home dashboard" }] },
  {
    label: "People",
    items: [
      { to: "/users", label: "Users", icon: Users, keywords: "accounts people" },
      { to: "/sessions", label: "Sessions", icon: Globe, keywords: "sign-ins devices countries" },
      { to: "/keys", label: "Keys", icon: KeyRound, keywords: "ai keys api keys byok providers mcp oauth tools" },
    ],
  },
  { label: "Revenue", items: [{ to: "/billing", label: "Billing", icon: CreditCard, keywords: "payments subscriptions money stripe" }] },
  {
    label: "Product",
    items: [
      { to: "/content", label: "Content", icon: FileStack, keywords: "projects files snips templates" },
      { to: "/storage", label: "Storage", icon: HardDrive, keywords: "uploads bytes" },
      { to: "/ai", label: "AI usage", icon: Sparkles, keywords: "assistant tokens requests" },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/compiler", label: "Compiler", icon: Terminal, keywords: "compiles latex jobs queue client keys", signal: "compiling" },
      { to: "/emails", label: "Email", icon: Mail, keywords: "delivery bounces", signal: "email" },
      { to: "/audit", label: "Audit log", icon: ScrollText, keywords: "events security" },
      { to: "/system", label: "System", icon: Server, keywords: "health database redis compiler", signal: "health" },
    ],
  },
];
const PAGES: JumpPage[] = NAV.flatMap((group) => group.items);

export interface AdminSignals {
  /** "ok", "down" (a service is failing), or "unknown" (not heard yet, or the check itself failed). */
  health: "ok" | "down" | "unknown";
  /** The services that are down. */
  down: string[];
  /** Emails failed, bounced, or complained about in the last seven days. */
  undelivered: number;
  /** Compiles running or waiting now, or null when the compiler cannot be asked. */
  compiling: number | null;
}

const SignalsContext = createContext<AdminSignals>({ health: "unknown", down: [], undelivered: 0, compiling: null });

/** How the platform is doing, polled once for the whole panel: the sidebar marks System and Email with it, and the overview leads with what needs attention. */
export function useAdminSignals(): AdminSignals {
  return useContext(SignalsContext);
}

function usePolledSignals(): AdminSignals {
  const system = useAdminData(() => adminAPI.system(), "signals:system", 60_000);
  const emails = useAdminData(() => adminAPI.emails({ days: 7, limit: 1 }), "signals:emails", 300_000);
  const compiler = useAdminData(() => adminAPI.compilerLive(), "signals:compiler", 10_000);
  const down = system.data
    ? (
        [
          ["Database", system.data.database.ok],
          ["Redis", system.data.redis.ok],
          ["Compiler", system.data.compiler.ok],
        ] as const
      )
        .filter(([, ok]) => !ok)
        .map(([name]) => name)
    : [];
  const totals = emails.data?.totals;
  return {
    health: !system.data || system.error ? "unknown" : down.length ? "down" : "ok",
    down,
    undelivered: totals ? (totals.failed ?? 0) + (totals.bounced ?? 0) + (totals.complained ?? 0) : 0,
    compiling: compiler.data?.up ? compiler.data.active + compiler.data.queued : null,
  };
}

/** What a nav row shows after its name: a health dot on System, a count of undelivered mail on Email. */
function NavSignal({ kind, signals }: { kind: NavItem["signal"]; signals: AdminSignals }) {
  if (kind === "health" && signals.health !== "unknown") {
    const ok = signals.health === "ok";
    return <span role="img" aria-label={ok ? "All services up" : `Down: ${signals.down.join(", ")}`} title={ok ? "All services up" : `Down: ${signals.down.join(", ")}`} className={cn("size-2 shrink-0 rounded-full", ok ? "bg-success" : "bg-danger")} />;
  }
  if (kind === "compiling" && signals.compiling) {
    return (
      <span aria-label={`${signals.compiling} compiling now`} title="Running or waiting now" className="rounded-full bg-surface px-1.5 type-micro font-medium text-foreground tabular-nums">
        {signals.compiling}
      </span>
    );
  }
  if (kind === "email" && signals.undelivered > 0) {
    return (
      <span aria-label={`${signals.undelivered} undelivered in the last 7 days`} title="Failed, bounced, or complained about in the last 7 days" className="rounded-full bg-danger/15 px-1.5 type-micro font-medium text-danger tabular-nums">
        {signals.undelivered}
      </span>
    );
  }
  return null;
}

/** The frame around the sign-in card and the "not an administrator" card. */
function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between px-5 @min-[40rem]:px-8">
        <span className="inline-flex items-center gap-3">
          <BrandMarks.logo className="h-5 w-auto fill-foreground" />
          <span className="type-small font-medium text-muted-foreground">Admin</span>
        </span>
        <ModeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">{children}</main>
    </div>
  );
}

const stay = () => {};

/**
 * The panel's front door: an email address, then the six-digit code sent to it. There are no passwords. Codes go only to administrators, and the server limits how often they are sent.
 */
function SignIn() {
  const [codeFor, setCodeFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    setBusy(true);
    try {
      const result = await adminAPI.requestCode(email);
      setCodeFor(result.email);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send a code. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stage>
      <AuthCard title="Admin sign-in">
        <form onSubmit={submit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" name="email" type="email" autoComplete="username" autoFocus required disabled={busy} className={authInput} />
          </div>
          <Button size="lg" className="w-full" type="submit" disabled={busy}>
            {busy ? "Sending code" : "Send code"}
          </Button>
          <p className="type-small text-muted-foreground">We email a six-digit code to administrators.</p>
        </form>
      </AuthCard>
      {/* The gate re-renders into the panel as soon as the sign-in lands. The handler is still passed: without one the dialog sends people to the dashboard. */}
      {codeFor && <VerificationModal email={codeFor} isOpen onClose={() => setCodeFor(null)} onSuccess={stay} onResend={() => adminAPI.requestCode(codeFor)} />}
    </Stage>
  );
}

/** Ends the session and returns to the panel's front door. The site's own sign-out goes to /login, which the admin host does not have. */
async function signOut(base: string) {
  try {
    await apiFetch(`${API_URL}/auth/logout`, { method: "POST" });
  } catch {
    // Signing out anyway.
  }
  document.cookie = `texer_signed_in=; max-age=0; path=/; samesite=lax${window.location.protocol === "https:" ? "; secure" : ""}`;
  window.location.assign(base || "/");
}

const THEMES = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

const noop = () => () => {};

/**
 * The administrator's own row at the foot of the sidebar: face, name, and address, opening a menu with the theme, a way back to the site, and Sign out. On a narrow screen only the face shows, at the end of the top bar.
 */
function AccountMenu({ admin, compact = false }: { admin: AdminMe; compact?: boolean }) {
  const { user } = useAuth();
  const base = useAdminBase();
  const site = useSiteHome();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const current = THEMES.find((t) => t.value === (mounted ? theme : "system")) ?? THEMES[0];
  const person = { id: admin.id, name: admin.name, email: admin.email, avatarUrl: user?.id === admin.id ? user.avatarUrl : null };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {compact ? (
          <button type="button" aria-label={`Account menu for ${admin.name}`} className="grid size-[var(--control-height)] place-items-center rounded-full transition-colors hover:bg-surface-hover data-[state=open]:bg-surface-hover">
            <Avatar person={person} size="md" decorative />
          </button>
        ) : (
          <button type="button" aria-label={`Account menu for ${admin.name}`} className="flex h-12 w-full items-center gap-2.5 rounded-[var(--radius)] px-2 text-start transition-colors hover:bg-surface-hover data-[state=open]:bg-surface-hover">
            <Avatar person={person} size="md" decorative />
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate type-base font-medium">{admin.name}</span>
              <span className="truncate type-small text-muted-foreground">{admin.email}</span>
            </span>
            <ChevronUp aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={compact ? "bottom" : "top"} align={compact ? "end" : "start"} sideOffset={6} className={cn("min-w-60", !compact && "w-[var(--radix-dropdown-menu-trigger-width)]")}>
        <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2">
          <Avatar person={person} size="lg" decorative />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate type-base font-medium">{admin.name}</span>
            <span className="truncate type-small font-normal text-muted-foreground">{admin.email}</span>
            <span className="type-small font-normal text-muted-foreground">{admin.root ? "Root administrator" : "Administrator"}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="h-10">
            <current.icon className="size-4 text-muted-foreground" />
            <span className="flex-1">Theme</span>
            <span className="text-muted-foreground">{current.label}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-40">
            <DropdownMenuRadioGroup value={current.value} onValueChange={setTheme}>
              {THEMES.map((t) => (
                <DropdownMenuRadioItem key={t.value} value={t.value} className="h-10">
                  {t.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem asChild className="h-10">
          <a href={site}>
            <ExternalLink />
            Back to TeXeR
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="h-10" onSelect={() => void signOut(base)}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const AdminMeContext = createContext<AdminMe | null>(null);

/** The administrator who is signed in, for a page that shows a control only to the root account. */
export function useAdminMe(): AdminMe | null {
  return useContext(AdminMeContext);
}

type Gate = { state: "checking" } | { state: "ok"; admin: AdminMe } | { state: "denied"; message: string } | { state: "error"; message: string; unreachable?: boolean };

/**
 * Everything under the admin panel renders inside this. It shows the sign-in when nobody is signed in, a refusal when the account is not an operator, and the panel otherwise. The check here is for the interface only: the API refuses every admin route on its own, whatever the page does.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isInitialized, isAuthenticated } = useAuth();
  const base = useAdminBase();
  const site = useSiteHome();
  const pathname = usePathname() ?? "";
  const [gate, setGate] = useState<Gate>({ state: "checking" });
  const [attempt, setAttempt] = useState(0);
  const signedIn = isInitialized && (isAuthenticated || !!user);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    adminAPI
      .me()
      .then((admin) => !cancelled && setGate({ state: "ok", admin }))
      .catch((err: unknown) => {
        if (cancelled) return;
        const status = err instanceof ApiError ? err.status : 0;
        if (status === 403) setGate({ state: "denied", message: err instanceof Error ? err.message : "This account is not an administrator." });
        else if (status === 404) setGate({ state: "denied", message: "The admin panel is not available on this server." });
        else if (status === 401) setGate({ state: "error", message: "The API did not recognize this sign-in. Sign out, then sign in again." });
        else if (status === 0) setGate({ state: "error", unreachable: true, message: `Could not reach the API at ${API_URL}. Check that it is running.` });
        else setGate({ state: "error", message: `The API answered with an error (${status}). Try again in a moment.` });
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn, user?.id, attempt]);

  // While the sign-in and the operator check are on their way: the quiet loading screen, since the panel's frame depends on who is signed in.
  if (!isInitialized) return <LoadingScreen label="Loading the admin panel" />;
  if (!signedIn) return <SignIn />;
  if (gate.state === "checking") return <LoadingScreen label="Loading the admin panel" />;

  if (gate.state !== "ok") {
    const retry = () => (setGate({ state: "checking" }), setAttempt((n) => n + 1));
    const signedInAs = user?.email && (
      <p className="mt-6 type-small text-muted-foreground">
        Signed in as <span className="text-foreground">{user.email}</span>.
      </p>
    );
    // The site's status pages, with the panel's own reason in place of the default sentence (the API's messages may end without a full stop).
    const reason = /[.!?]$/.test(gate.message.trim()) ? gate.message : `${gate.message.trim()}.`;
    if (gate.state === "denied") {
      return (
        <StatusPage kind="forbidden" sentence={reason} actions={[{ label: "Sign out", onClick: () => void signOut(base) }, { label: "Back to TeXeR", href: site }]}>
          {signedInAs}
        </StatusPage>
      );
    }
    return (
      <StatusPage kind={gate.unreachable ? "offline" : "error"} sentence={reason} actions={[{ label: "Try again", onClick: retry }, { label: "Sign out", onClick: () => void signOut(base) }]}>
        {signedInAs}
      </StatusPage>
    );
  }

  const here = (pathname.startsWith("/admin") ? pathname.slice(6) : pathname).replace(/\/$/, "");
  const isActive = (to: string) => (to === "" ? here === "" : here === to || here.startsWith(`${to}/`));

  return (
    <AdminMeContext.Provider value={gate.admin}>
      <Panel admin={gate.admin} isActive={isActive}>
        {children}
      </Panel>
    </AdminMeContext.Provider>
  );
}

/** The signed-in panel: the sidebar (Jump to, the grouped pages, the account) and the page. */
function Panel({ admin, isActive, children }: { admin: AdminMe; isActive: (to: string) => boolean; children: ReactNode }) {
  const signals = usePolledSignals();
  const [jumping, setJumping] = useState(false);

  // ⌘K or Ctrl+K anywhere in the panel.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        setJumping((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <SignalsContext.Provider value={signals}>
    <div className="flex min-h-dvh flex-col bg-background text-foreground @min-[56rem]:flex-row">
      <aside className="flex shrink-0 flex-col border-line @max-[56rem]:border-b @min-[56rem]:sticky @min-[56rem]:top-0 @min-[56rem]:h-dvh @min-[56rem]:w-60 @min-[56rem]:border-e">
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 px-4">
          <AdminLink to="" aria-label="Admin overview" className="inline-flex items-center gap-3">
            <BrandMarks.logo className="h-[18px] w-auto fill-foreground" />
            <span className="type-small font-medium text-muted-foreground">Admin</span>
          </AdminLink>
          <span className="flex items-center gap-1 @min-[56rem]:hidden">
            <button type="button" onClick={() => setJumping(true)} aria-label="Jump to" className="grid size-[var(--control-height)] place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground">
              <Search className="size-4" />
            </button>
            <AccountMenu admin={admin} compact />
          </span>
        </div>
        <div className="hidden px-2 pb-2 @min-[56rem]:block">
          <JumpButton onClick={() => setJumping(true)} />
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-2 [scrollbar-width:none] @min-[56rem]:flex-1 @min-[56rem]:flex-col @min-[56rem]:gap-4 @min-[56rem]:overflow-y-auto @min-[56rem]:pt-1">
          {NAV.map((group) => (
            <div key={group.label ?? "top"} role="group" aria-label={group.label ?? undefined} className="contents @min-[56rem]:flex @min-[56rem]:flex-col @min-[56rem]:gap-0.5">
              {group.label && <p className="hidden px-3 pb-1 type-micro font-medium text-muted-foreground @min-[56rem]:block">{group.label}</p>}
              {group.items.map(({ to, label, icon: Icon, signal }) => (
                <AdminLink
                  key={to}
                  to={to}
                  aria-current={isActive(to) ? "page" : undefined}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2.5 rounded-[var(--radius-item)] px-3 type-base whitespace-nowrap text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground",
                    isActive(to) && "bg-surface font-medium text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                  <NavSignal kind={signal} signals={signals} />
                </AdminLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="hidden shrink-0 border-t border-line p-2 @min-[56rem]:block">
          <AccountMenu admin={admin} />
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-6 px-4 py-6 @min-[40rem]:px-8 @min-[40rem]:py-8">
          {/* Pages read their list state from the address, which needs a boundary to render on the server. */}
          <Suspense fallback={null}>{children}</Suspense>
        </div>
      </main>
    </div>
      <AdminJump pages={PAGES} open={jumping} onOpenChange={setJumping} />
    </SignalsContext.Provider>
  );
}
