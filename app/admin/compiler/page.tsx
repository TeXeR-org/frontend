"use client";

import { BarList, ChartCard, DayChart, Meter, StatTile } from "@/components/admin/charts";
import { CompilerClients } from "@/components/admin/CompilerClients";
import { count, ms } from "@/components/admin/format";
import { AdminLink, LoadState, Pager, Pill, sortOf, sortParams, useAdminData, useListParams, useSearchBox } from "@/components/admin/parts";
import { PageHeader } from "@/components/essential/layout/PageHeader";
import { Search } from "@/components/icons";
import { DataTable, type DataTableColumn } from "@razzui/ui/data-display/DataTable";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RelativeTime } from "@razzui/ui/data-display/RelativeTime";
import { adminAPI, type CompileRecordRow, type LiveCompile } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

const RANGES = [
  { value: "1", label: "24 hours" },
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

/** Who asked for a compile, in words. */
const clientWords = (client: string) => (client === "texer" ? "TeXeR" : client === "anonymous" ? "Anonymous" : client);
const SOURCES: Record<string, string> = { editor: "Editor", "tikz-preview": "TikZ preview", "latex-templates-prebuild": "Template prebuild", "tikz-components-prebuild": "TikZ prebuild", api: "API" };
const sourceWords = (source: string | null) => (source ? (SOURCES[source] ?? source) : "");

const OUTCOMES: Record<string, { label: string; tone: "good" | "warn" | "bad" | "muted" }> = {
  success: { label: "Compiled", tone: "good" },
  failure: { label: "TeX errors", tone: "warn" },
  timeout: { label: "Timed out", tone: "bad" },
  error: { label: "Compiler error", tone: "bad" },
  refused: { label: "Refused", tone: "muted" },
  rejected: { label: "Server busy", tone: "bad" },
};
const outcome = (o: string) => OUTCOMES[o] ?? { label: o, tone: "muted" as const };

function Who({ client, source }: { client: string; source: string | null }) {
  return (
    <span className="flex flex-col leading-tight">
      <span className="font-medium">{clientWords(client)}</span>
      {source && <span className="type-small text-muted-foreground">{sourceWords(source)}</span>}
    </span>
  );
}

function Account({ user }: { user: { id: number; name: string; email: string } | null }) {
  if (!user) return <span className="text-muted-foreground">None</span>;
  return (
    <AdminLink to={`/users/${user.id}`} className="flex flex-col leading-tight hover:underline">
      <span>{user.name}</span>
      <span className="type-small text-muted-foreground">{user.email}</span>
    </AdminLink>
  );
}

function Project({ title, uid }: { title: string | null; uid: string | null }) {
  if (!uid) return <span className="text-muted-foreground">None</span>;
  return (
    <span className="flex min-w-0 flex-col leading-tight">
      <span className="truncate">{title ?? "Deleted project"}</span>
      <span className="font-mono type-micro text-muted-foreground">{uid}</span>
    </span>
  );
}

const LIVE_COLUMNS: DataTableColumn<LiveCompile>[] = [
  { id: "who", header: "From", cell: (j) => <Who client={j.client} source={j.source} /> },
  { id: "account", header: "Account", cell: (j) => <Account user={j.user} /> },
  { id: "project", header: "Project", cell: (j) => <Project title={j.projectTitle} uid={j.projectUid} /> },
  { id: "engine", header: "Engine", cell: (j) => j.engine },
  { id: "state", header: "State", cell: (j) => (j.state === "running" ? <Pill tone="good">Running</Pill> : <Pill tone="warn">Waiting</Pill>) },
  { id: "elapsed", header: "For", align: "end", cell: (j) => <span className="tabular-nums">{ms(j.elapsedMs)}</span> },
];

/** What the compiler is doing this moment, checked every two seconds. */
function Live() {
  const { data, error } = useAdminData(() => adminAPI.compilerLive(), "compiler:live", 2000);
  if (!data) return <LoadState error={error} loading={!error} has={false} />;
  if (!data.up) {
    return (
      <div role="status" className="flex items-center gap-3 rounded-[var(--radius-card)] border border-danger/40 bg-danger/10 px-4 py-3 type-base">
        <span className="size-2 shrink-0 rounded-full bg-danger" aria-hidden />
        The compiler is not answering: {data.error}
      </div>
    );
  }
  const running = data.jobs.filter((j) => j.state === "running").length;
  return (
    <section aria-labelledby="compiler-live" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="compiler-live" className="flex items-center gap-2 text-lg font-semibold">
            <span className={cn("size-2 rounded-full", data.queued > 0 ? "bg-warning" : "bg-success")} aria-hidden />
            Now
          </h2>
          <p className="mt-1 type-base text-muted-foreground">
            {data.active === 0 && data.queued === 0 ? "Nothing is compiling." : `${count(running)} compiling, ${count(data.queued)} waiting.`} Engines: {data.engines.join(", ")}. Checked <RelativeTime value={data.checkedAt} />.
          </p>
        </div>
        <div className="flex w-full max-w-72 flex-col gap-1.5">
          <p className="flex justify-between type-small text-muted-foreground tabular-nums">
            <span>In use</span>
            <span>
              {count(data.active)} of {count(data.capacity)}
            </span>
          </p>
          <Meter value={data.active} max={data.capacity} label="Compiles running out of the compiler's capacity" />
          <p className="flex justify-between type-small text-muted-foreground tabular-nums">
            <span>Queue</span>
            <span>
              {count(data.queued)} of {count(data.queueLimit)}
            </span>
          </p>
          <Meter value={data.queued} max={data.queueLimit} label="Compiles waiting out of the queue's limit" />
        </div>
      </div>
      <DataTable searchable={false} label="Compiles now" columns={LIVE_COLUMNS} rows={data.jobs} rowId={(j) => String(j.id)} emptyTitle="Nothing is compiling right now." />
    </section>
  );
}

const RECORD_COLUMNS: DataTableColumn<CompileRecordRow>[] = [
  { id: "finishedAt", header: "Finished", firstDirection: "desc", cell: (r) => <RelativeTime value={r.finishedAt} className="text-muted-foreground" /> },
  { id: "client", header: "From", firstDirection: "asc", cell: (r) => <Who client={r.client} source={r.source} /> },
  { id: "account", header: "Account", cell: (r) => <Account user={r.user} /> },
  { id: "project", header: "Project", cell: (r) => <Project title={r.projectTitle} uid={r.projectUid} /> },
  { id: "engine", header: "Engine", firstDirection: "asc", cell: (r) => r.engine },
  {
    id: "outcome",
    header: "Outcome",
    firstDirection: "asc",
    cell: (r) => {
      const o = outcome(r.outcome);
      return <Pill tone={o.tone}>{o.label}</Pill>;
    },
  },
  { id: "queuedMs", header: "Waited", align: "end", firstDirection: "desc", cell: (r) => <span className="tabular-nums text-muted-foreground">{r.queuedMs ? ms(r.queuedMs) : "None"}</span> },
  { id: "durationMs", header: "Took", align: "end", firstDirection: "desc", cell: (r) => <span className="tabular-nums">{ms(r.durationMs)}</span> },
];

/** Every finished compile, filtered and sorted on the server; the view lives in the address. */
function History({ clients }: { clients: string[] }) {
  const [params, set] = useListParams({ days: "30", client: "all", outcome: "all", engine: "all", q: "", sort: "finishedAt", order: "desc", page: "1" });
  const [query, setQuery] = useSearchBox(params.q, (text) => set({ q: text, page: "1" }, { replace: true }));
  const page = Math.max(Number(params.page) || 1, 1);
  const { data, error, loading } = useAdminData(
    () =>
      adminAPI.compilerRecords({
        client: params.client === "all" ? undefined : params.client,
        outcome: params.outcome === "all" ? undefined : params.outcome,
        engine: params.engine === "all" ? undefined : params.engine,
        search: params.q.trim() || undefined,
        sort: params.sort,
        order: params.order === "asc" ? "asc" : "desc",
        page,
        limit: 25,
      }),
    JSON.stringify({ ...params, days: undefined }),
    15_000,
  );
  const filter = (key: "client" | "outcome" | "engine", label: string, options: { value: string; label: string }[]) => (
    <Select value={params[key]} onValueChange={(v) => set({ [key]: v, page: "1" })}>
      <SelectTrigger aria-label={label} className="w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  return (
    <section aria-labelledby="compiler-history" className="flex flex-col gap-3">
      <div>
        <h2 id="compiler-history" className="text-lg font-semibold">
          History
        </h2>
        <p className="mt-1 type-base text-muted-foreground">{data ? `${count(data.meta.total)} ${data.meta.total === 1 ? "compile" : "compiles"} recorded.` : "Every compile the compiler has reported."}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search compiles" placeholder="Search by project id or job id" value={query} onChange={(e) => setQuery(e.target.value)} className="ps-9" />
        </div>
        {filter("client", "From", [{ value: "all", label: "Everyone" }, ...clients.map((c) => ({ value: c, label: clientWords(c) }))])}
        {filter("outcome", "Outcome", [{ value: "all", label: "Any outcome" }, ...Object.entries(OUTCOMES).map(([value, o]) => ({ value, label: o.label }))])}
        {filter("engine", "Engine", [{ value: "all", label: "Any engine" }, ...["pdflatex", "xelatex", "lualatex", "latex"].map((e) => ({ value: e, label: e }))])}
      </div>
      <LoadState error={error} loading={false} has={!!data} />
      {(data || !error) && (
        <>
          <DataTable searchable={false} state={!data ? "loading" : "ready"} label="Compiles" columns={RECORD_COLUMNS} rows={data?.data ?? []} rowId={(r) => String(r.id)} sort={sortOf(params)} manualSort onSortChange={(next) => set(sortParams(next, { sort: "finishedAt", order: "desc" }))} pageSize={0} footer={data ? <Pager meta={data.meta} onPage={(next) => set({ page: String(next) })} /> : undefined} emptyTitle="No compile matches." />
        </>
      )}
    </section>
  );
}

export default function AdminCompilerPage() {
  const [params, set] = useListParams({ range: "30" });
  const range = RANGES.some((r) => r.value === params.range) ? params.range : "30";
  const days = Number(range);
  const span = RANGES.find((r) => r.value === range)!.label;
  const { data, error, loading, reload } = useAdminData(() => adminAPI.compiler(days), `compiler:${range}`, 30_000);
  const clientNames = data ? [...new Set(["texer", "anonymous", ...data.byClient.map((c) => c.name), ...data.clients.map((c) => c.name)])] : ["texer", "anonymous"];

  return (
    <>
      <PageHeader title="Compiler" description="Every compile the compiler runs: TeXeR's own, other projects' with their keys, and anonymous ones. Never a document, only who, how long, and how it ended." actions={<Segmented value={range} onValueChange={(v) => set({ range: v })} options={RANGES} label="Time range" />} />
      <Live />
      <LoadState error={error} loading={loading} has={!!data} />
      {data && (
        <div className={cn("flex flex-col gap-6 transition-opacity", loading && "opacity-60")}>
          <div className="grid grid-cols-2 gap-3 @min-[48rem]:grid-cols-3 @min-[80rem]:grid-cols-6">
            <StatTile label={`Compiles, ${span}`} value={count(data.total)} note={`${count(data.today)} in the last 24 hours`} />
            <StatTile label="Compiled" value={data.successRate === null ? "None" : `${Math.round(data.successRate * 1000) / 10}%`} note="The rest had TeX errors or failed" />
            <StatTile label="Typical compile" value={ms(data.timing.p50Ms)} note={`${ms(data.timing.p95Ms)} for the slowest 5%`} />
            <StatTile label="Waiting in the queue" value={ms(data.timing.avgQueueMs)} note={`At most ${ms(data.timing.maxQueueMs)}`} />
            <StatTile to="/users" label="Accounts" value={count(data.accounts)} note="Compiling in TeXeR's editor" />
            <StatTile label="Clients with keys" value={count(data.clients.filter((c) => !c.revokedAt).length)} note={`${count(data.clients.filter((c) => c.revokedAt).length)} revoked`} />
          </div>

          <div className="grid gap-3 @min-[56rem]:grid-cols-2">
            <ChartCard title="Compiles per day" summary={`${count(data.total)} in ${span}`}>
              <DayChart data={data.series.all} unit="compiles" />
            </ChartCard>
            <ChartCard title="Did not compile, per day" summary={`${count(data.series.failed.reduce((s, d) => s + d.count, 0))} in ${span}`}>
              <DayChart data={data.series.failed} unit="compiles" />
            </ChartCard>
          </div>

          <div className="grid gap-3 @min-[40rem]:grid-cols-2 @min-[72rem]:grid-cols-4">
            <ChartCard title="From" summary={span}>
              <BarList items={data.byClient.map((c) => ({ key: c.name, label: clientWords(c.name), value: c.count }))} empty="No compiles yet." />
            </ChartCard>
            <ChartCard title="Outcome" summary={span}>
              <BarList items={data.byOutcome.map((o) => ({ key: o.name, label: outcome(o.name).label, value: o.count }))} empty="No compiles yet." />
            </ChartCard>
            <ChartCard title="Engine" summary={span}>
              <BarList items={data.byEngine.map((e) => ({ key: e.name, label: e.name, value: e.count }))} empty="No compiles yet." />
            </ChartCard>
            <ChartCard title="Inside TeXeR" summary={span}>
              <BarList items={data.bySource.map((s) => ({ key: s.name, label: sourceWords(s.name), value: s.count }))} empty="No compiles yet." />
            </ChartCard>
          </div>

          <CompilerClients clients={data.clients} days={days} onChanged={reload} />
        </div>
      )}
      <History clients={clientNames} />
    </>
  );
}
