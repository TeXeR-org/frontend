"use client";

import { BarList, ChartCard, DayChart, StatTile } from "@/components/admin/charts";
import { count } from "@/components/admin/format";
import { AdminLink, LoadState, useAdminData, useListParams } from "@/components/admin/parts";
import { PageHeader } from "@/components/essential/layout/PageHeader";
import { Segmented } from "@/components/ui/segmented";
import { RelativeTime } from "@razzui/ui/data-display/RelativeTime";
import { adminAPI, type DayCount } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

const RANGES = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

const PROVIDERS: Record<string, string> = { anthropic: "Anthropic", openai: "OpenAI", gemini: "Google Gemini", openrouter: "OpenRouter", mistral: "Mistral", groq: "Groq", xai: "xAI", deepseek: "DeepSeek", compatible: "OpenAI-compatible" };
const providerName = (p: string | null) => (p ? (PROVIDERS[p] ?? p) : "Unknown");
const ACTIONS: Record<string, string> = { "ai_key.add": "Linked an AI key", "ai_key.replace": "Replaced an AI key", "ai_key.remove": "Removed an AI key", "oauth.approve": "Connected an AI tool", "oauth.revoke": "Disconnected an AI tool" };
const sum = (series: DayCount[]) => series.reduce((total, d) => total + d.count, 0);

/**
 * Every key people have linked, counted and never shown: their own AI provider keys (which Axya runs on), their TeXeR API keys, and the AI tools they connected over MCP. Removals and replacements are counted from the audit log, so from when it began recording them.
 */
export default function AdminKeysPage() {
  const [params, set] = useListParams({ days: "30" });
  const range = RANGES.some((r) => r.value === params.days) ? params.days : "30";
  const span = RANGES.find((r) => r.value === range)!.label;
  const { data, error, loading } = useAdminData(() => adminAPI.keys(Number(range)), range, 60_000);

  return (
    <>
      <PageHeader title="Keys" description="The keys people have linked to their accounts, counted: AI provider keys for Axya, TeXeR API keys, and AI tools connected over MCP. No key is ever shown or readable here." actions={<Segmented value={range} onValueChange={(days) => set({ days })} options={RANGES} label="Time range" />} />
      <LoadState error={error} loading={loading} has={!!data} />
      {data && (
        <div className={cn("flex flex-col gap-6 transition-opacity", loading && "opacity-60")}>
          <section aria-labelledby="keys-ai" className="flex flex-col gap-3">
            <h2 id="keys-ai" className="text-lg font-semibold">
              AI provider keys
            </h2>
            <div className="grid grid-cols-2 gap-3 @min-[56rem]:grid-cols-4">
              <StatTile label="Keys linked" value={count(data.ai.total)} note={`On ${count(data.ai.accounts)} ${data.ai.accounts === 1 ? "account" : "accounts"}`} />
              <StatTile label={`Linked, ${span}`} value={count(sum(data.ai.series.linked))} note={`${count(sum(data.ai.series.replaced))} replaced`} />
              <StatTile label={`Removed, ${span}`} value={count(sum(data.ai.series.removed))} note="Since the audit log began recording it" />
              <StatTile label="Unused for 30 days" value={count(data.ai.unused30d)} note="Or never used" />
            </div>
            <div className="grid gap-3 @min-[56rem]:grid-cols-3">
              <ChartCard title="Keys linked per day" summary={`${count(sum(data.ai.series.linked))} in ${span}`} className="@min-[56rem]:col-span-2">
                <DayChart data={data.ai.series.linked} unit="keys" />
              </ChartCard>
              <ChartCard title="By provider" summary={`${count(data.ai.total)} keys`}>
                <BarList items={data.ai.byProvider.map((p) => ({ key: p.name, label: providerName(p.name), value: p.count }))} empty="Nobody has linked a key yet." />
              </ChartCard>
              <ChartCard title="Keys removed per day" summary={`${count(sum(data.ai.series.removed))} in ${span}`} className="@min-[56rem]:col-span-3">
                <DayChart data={data.ai.series.removed} unit="keys" />
              </ChartCard>
            </div>
          </section>

          <section aria-labelledby="keys-tools" className="flex flex-col gap-3">
            <h2 id="keys-tools" className="text-lg font-semibold">
              Connected AI tools
            </h2>
            <div className="grid gap-3 @min-[56rem]:grid-cols-3">
              <div className="grid grid-cols-2 gap-3 @min-[56rem]:grid-cols-1">
                <StatTile label="Connections" value={count(data.tools.connected)} note={`On ${count(data.tools.accounts)} ${data.tools.accounts === 1 ? "account" : "accounts"}`} />
                <StatTile label={`Disconnected, ${span}`} value={count(sum(data.tools.series.revoked))} note={`${count(sum(data.tools.series.connected))} connected`} />
              </div>
              <ChartCard title="Connected per day" summary={`${count(sum(data.tools.series.connected))} in ${span}`}>
                <DayChart data={data.tools.series.connected} unit="connections" />
              </ChartCard>
              <ChartCard title="By tool" summary={`${count(data.tools.connected)} live`}>
                <BarList items={data.tools.byTool.map((t) => ({ key: t.name, label: t.name, value: t.count }))} empty="No AI tool is connected." />
              </ChartCard>
            </div>
          </section>

          <section aria-labelledby="keys-api" className="flex flex-col gap-3">
            <h2 id="keys-api" className="text-lg font-semibold">
              TeXeR API keys
            </h2>
            <div className="grid gap-3 @min-[56rem]:grid-cols-3">
              <div className="grid grid-cols-2 gap-3 @min-[56rem]:grid-cols-1">
                <StatTile label="Keys" value={count(data.api.total)} note={`On ${count(data.api.accounts)} ${data.api.accounts === 1 ? "account" : "accounts"}`} />
                <StatTile label="Unused for 30 days" value={count(data.api.unused30d)} note="Or never used" />
              </div>
              <ChartCard title="Created per day" summary={`${count(sum(data.api.series.created))} in ${span}`} className="@min-[56rem]:col-span-2">
                <DayChart data={data.api.series.created} unit="keys" />
              </ChartCard>
            </div>
          </section>

          <ChartCard title="Latest changes" summary={<AdminLink to="/audit" className="hover:text-foreground">Audit log</AdminLink>}>
            {data.recent.length === 0 ? (
              <p className="py-6 text-center type-small text-muted-foreground">No key has been linked, removed, or connected since the audit log began recording it.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {data.recent.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 py-2">
                    <span className="flex min-w-0 flex-1 flex-col leading-tight">
                      <span className="type-base">
                        {ACTIONS[e.action] ?? e.action}
                        {e.action.startsWith("ai_key.") && <span className="text-muted-foreground">: {providerName(e.provider)}</span>}
                      </span>
                      {e.userId ? (
                        <AdminLink to={`/users/${e.userId}`} className="truncate type-small text-muted-foreground hover:text-foreground">
                          {e.email ?? `Account ${e.userId}`}
                        </AdminLink>
                      ) : (
                        <span className="type-small text-muted-foreground">No account</span>
                      )}
                    </span>
                    <RelativeTime value={e.createdAt} className="shrink-0 type-small text-muted-foreground" />
                  </li>
                ))}
              </ul>
            )}
          </ChartCard>
        </div>
      )}
    </>
  );
}
