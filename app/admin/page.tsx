"use client";

import { useAdminSignals } from "@/components/admin/AdminShell";
import { BarList, ChartCard, DayChart, StatTile, Trend } from "@/components/admin/charts";
import { bytes, count, money, title } from "@/components/admin/format";
import { AdminLink, Country, LoadState, Pill, StatusPill, outcomeTone, useAdminData, useListParams } from "@/components/admin/parts";
import { PageHeader } from "@/components/essential/layout/PageHeader";
import { ArrowRight } from "@/components/icons";
import { Segmented } from "@/components/ui/segmented";
import { RelativeTime } from "@razzui/ui/data-display/RelativeTime";
import { adminAPI, type DayCount, type Tally } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

const RANGES = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

const sum = (series: DayCount[]) => series.reduce((total, d) => total + d.count, 0);
const tally = (rows: Tally[]) => rows.map((r) => ({ key: r.name, label: r.name, value: r.count }));

/** A day series asked for over twice the range, split into the range itself and the one before it, so every count can say how it compares. */
function split(series: DayCount[], days: number) {
  const current = series.slice(-days);
  const previous = series.slice(0, Math.max(0, series.length - days));
  return { current, now: sum(current), before: sum(previous) };
}

/** What needs looking at, first: services down and undelivered mail. A quiet line when nothing does. */
function Attention({ generatedAt }: { generatedAt: string }) {
  const signals = useAdminSignals();
  const items: { to: string; tone: "bad" | "warn"; text: string }[] = [];
  if (signals.health === "down") items.push({ to: "/system", tone: "bad", text: `${signals.down.join(", ")} ${signals.down.length === 1 ? "is" : "are"} down` });
  if (signals.undelivered > 0) items.push({ to: "/emails?days=7", tone: "warn", text: `${count(signals.undelivered)} ${signals.undelivered === 1 ? "email" : "emails"} not delivered in the last 7 days` });

  if (items.length === 0) {
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 type-small text-muted-foreground">
        <span className={cn("size-2 rounded-full", signals.health === "ok" ? "bg-success" : "bg-muted-foreground")} aria-hidden />
        {signals.health === "ok" ? "All services up, and every email delivered this week." : "Checking the services."}
        <span>
          Figures from <RelativeTime value={generatedAt} />.
        </span>
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2" role="status">
      {items.map((item) => (
        <AdminLink
          key={item.to}
          to={item.to}
          className={cn(
            "group/alert flex items-center gap-3 rounded-[var(--radius-card)] border px-4 py-3 type-base transition-colors",
            item.tone === "bad" ? "border-danger/40 bg-danger/10 hover:bg-danger/15" : "border-warning/40 bg-warning/10 hover:bg-warning/15",
          )}
        >
          <span className={cn("size-2 shrink-0 rounded-full", item.tone === "bad" ? "bg-danger" : "bg-warning")} aria-hidden />
          <span className="flex-1">{item.text}</span>
          <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/alert:translate-x-0.5" />
        </AdminLink>
      ))}
    </div>
  );
}

/** The newest accounts, each a way to its page. */
function RecentSignups() {
  const { data } = useAdminData(() => adminAPI.users({ sort: "createdAt", order: "desc", limit: 6 }), "overview:signups", 60_000);
  return (
    <ChartCard title="Newest accounts" summary={<AdminLink to="/users" className="hover:text-foreground">All users</AdminLink>}>
      {!data ? (
        <p className="py-6 text-center type-small text-muted-foreground">Loading</p>
      ) : data.data.length === 0 ? (
        <p className="py-6 text-center type-small text-muted-foreground">No accounts yet.</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {data.data.map((u) => (
            <li key={u.id}>
              <AdminLink to={`/users/${u.id}`} className="flex items-center gap-3 rounded-[var(--radius-item)] px-2 py-2 transition-colors hover:bg-surface-hover">
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="flex items-center gap-2 truncate type-base">
                    {u.name}
                    {u.plan !== "free" && <Pill>{title(u.plan)}</Pill>}
                    <StatusPill status={u.status} />
                    {!u.verified && <Pill tone="warn">Unverified</Pill>}
                  </span>
                  <span className="truncate type-small text-muted-foreground">{u.email}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5 type-small text-muted-foreground">
                  <RelativeTime value={u.createdAt} />
                  <Country code={u.country} short />
                </span>
              </AdminLink>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  );
}

const actionWords = (action: string) => action.replace(/[._]/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** The latest security-relevant events, as the audit log shows them. */
function RecentEvents() {
  const { data } = useAdminData(() => adminAPI.audit({ sort: "createdAt", order: "desc", limit: 8 }), "overview:audit", 60_000);
  return (
    <ChartCard title="Latest events" summary={<AdminLink to="/audit" className="hover:text-foreground">Audit log</AdminLink>}>
      {!data ? (
        <p className="py-6 text-center type-small text-muted-foreground">Loading</p>
      ) : data.data.length === 0 ? (
        <p className="py-6 text-center type-small text-muted-foreground">Nothing recorded yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {data.data.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2">
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="flex items-center gap-2 truncate type-base">
                  {actionWords(e.action)}
                  {e.outcome !== "success" && <Pill tone={outcomeTone(e.outcome)}>{title(e.outcome)}</Pill>}
                </span>
                <span className="truncate type-small text-muted-foreground">
                  {e.userId ? (
                    <AdminLink to={`/users/${e.userId}`} className="hover:text-foreground">
                      {e.email ?? `Account ${e.userId}`}
                    </AdminLink>
                  ) : (
                    (e.email ?? "No account")
                  )}
                  {e.target && ` → ${e.target.email ?? `account ${e.target.id}`}`}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-0.5 type-small text-muted-foreground">
                <RelativeTime value={e.createdAt} />
                {e.country && <Country code={e.country} short />}
              </span>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  );
}

export default function AdminOverviewPage() {
  const [params, set] = useListParams({ days: "30" });
  const range = RANGES.some((r) => r.value === params.days) ? params.days : "30";
  const days = Number(range);
  const span = `${days} days`;
  const setRange = (next: string) => set({ days: next });
  // Twice the range, so each count has the period before it to compare with (the other figures do not depend on the range).
  const { data, error, loading } = useAdminData(() => adminAPI.overview(days * 2), range, 60_000);

  const series = data
    ? {
        signups: split(data.series.signups, days),
        logins: split(data.series.logins, days),
        projects: split(data.series.projects, days),
        ai: split(data.series.aiRequests, days),
      }
    : null;
  const paid = data ? data.users.total - (data.users.byPlan.free ?? 0) : 0;

  return (
    <>
      <PageHeader title="Overview" description="Accounts, activity, and what is being used. Counts only: nobody's projects or snips are read here." actions={<Segmented value={range} onValueChange={setRange} options={RANGES} label="Time range" />} />
      <LoadState error={error} loading={loading} has={!!data} />
      {data && series && (
        <div className={cn("flex flex-col gap-6 transition-opacity", loading && "opacity-60")}>
          <Attention generatedAt={data.generatedAt} />

          {/* The few numbers that matter, each a way into the page that explains it, and how the range compares with the one before. */}
          <div className="grid grid-cols-2 gap-3 @min-[48rem]:grid-cols-3 @min-[80rem]:grid-cols-6">
            <StatTile to="/users" label="Accounts" value={count(data.users.total)} trend={<Trend current={series.signups.now} previous={series.signups.before} span={span} />} note={`${count(series.signups.now)} new in ${span}`} />
            <StatTile to="/sessions" label="Active today" value={count(data.users.active.day)} note={`${count(data.users.active.week)} this week, ${count(data.users.active.month)} this month`} />
            <StatTile to="/billing" label="Revenue, 30 days" value={money(data.billing.revenue30d.amount)} note={`${count(paid)} paid ${paid === 1 ? "account" : "accounts"}`} />
            <StatTile to="/content" label="Projects" value={count(data.content.projects)} trend={<Trend current={series.projects.now} previous={series.projects.before} span={span} />} note={`${count(series.projects.now)} created in ${span}`} />
            <StatTile to="/storage" label="Upload storage" value={bytes(data.storage.totalBytes)} note={`${count(data.content.snips)} snips, ${count(data.content.pdfs)} PDFs`} />
            <StatTile to="/ai" label={`AI requests, ${span}`} value={count(series.ai.now)} trend={<Trend current={series.ai.now} previous={series.ai.before} span={span} />} note={`${count(data.thisMonth.aiRequests)} this month`} />
          </div>

          <div className="grid gap-3 @min-[56rem]:grid-cols-2">
            <ChartCard title="Sign-ups per day" summary={<SeriesSummary s={series.signups} span={span} />}>
              <DayChart data={series.signups.current} unit="sign-ups" />
            </ChartCard>
            <ChartCard title="Sign-ins per day" summary={<SeriesSummary s={series.logins} span={span} />}>
              <DayChart data={series.logins.current} unit="sign-ins" />
            </ChartCard>
            <ChartCard title="Projects created per day" summary={<SeriesSummary s={series.projects} span={span} />}>
              <DayChart data={series.projects.current} unit="projects" />
            </ChartCard>
            <ChartCard title="AI requests per day" summary={<SeriesSummary s={series.ai} span={span} />}>
              <DayChart data={series.ai.current} unit="requests" />
            </ChartCard>
          </div>

          <div className="grid gap-3 @min-[56rem]:grid-cols-2">
            <RecentSignups />
            <RecentEvents />
          </div>

          <div className="grid gap-3 @min-[40rem]:grid-cols-2 @min-[72rem]:grid-cols-4">
            <ChartCard title="Plans" summary={`${count(data.users.total)} accounts`}>
              <BarList items={Object.entries(data.users.byPlan).map(([plan, value]) => ({ key: plan, label: title(plan), value }))} />
            </ChartCard>
            <ChartCard title="Countries" summary="Live sessions">
              <BarList items={data.sessions.countries.map((c) => ({ key: c.name, label: <Country code={c.name === "Unknown" ? null : c.name} />, value: c.count }))} />
            </ChartCard>
            <ChartCard title="Browsers" summary="Live sessions">
              <BarList items={tally(data.sessions.browsers)} />
            </ChartCard>
            <ChartCard title="Systems" summary="Live sessions">
              <BarList items={tally(data.sessions.systems)} />
            </ChartCard>
          </div>

          <div className="grid gap-3 @min-[40rem]:grid-cols-2 @min-[72rem]:grid-cols-4">
            <StatTile label="Verified accounts" value={count(data.users.verified)} note={`${count(data.users.twoFactor)} with two-factor sign-in`} />
            <StatTile to="/users?status=suspended" label="Disabled accounts" value={count(data.users.suspended)} note={`${count(data.users.deleted)} deleted`} />
            <StatTile to="/sessions" label="Live sessions" value={count(data.sessions.live)} note="Signed in and not expired" />
            <StatTile label="Snips converted this month" value={count(data.thisMonth.snipConversions)} note={`And ${count(data.thisMonth.pdfPages)} PDF pages`} />
          </div>
        </div>
      )}
    </>
  );
}

function SeriesSummary({ s, span }: { s: ReturnType<typeof split>; span: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      {count(s.now)} in {span}
      <Trend current={s.now} previous={s.before} span={span} />
    </span>
  );
}
