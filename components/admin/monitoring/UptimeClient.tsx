"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Clock, ExternalLink, HeartPulse, LoaderCircle, RefreshCw, Timer } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { StatCard } from "@/components/admin/StatCard";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { UptimeBars } from "@/components/admin/Charts";
import { useToast } from "@/components/admin/ToastProvider";
import { getUptimeSummary, runUptimeCheck } from "@/lib/admin";
import type { UptimeSummary } from "@/lib/types";
import { formatDateTime, formatNumber, formatPercent, formatRelativeTime } from "@/lib/utils";

function statusTone(status: string) {
  if (status === "up") return "success" as const;
  if (status === "degraded") return "warning" as const;
  if (status === "down") return "danger" as const;
  return "neutral" as const;
}

export function UptimeClient() {
  const [rangeDays, setRangeDays] = useState(30);
  const [data, setData] = useState<UptimeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const load = useCallback(async (days: number, background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const summary = await getUptimeSummary(days);
      setData(summary);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Uptime data is unavailable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(rangeDays, false);
  }, [load, rangeDays]);

  async function checkNow() {
    setChecking(true);
    try {
      await runUptimeCheck();
      toast("Uptime check completed.");
      await load(rangeDays, true);
    } catch (checkError) {
      toast(checkError instanceof Error ? checkError.message : "The uptime check failed.", "error");
    } finally {
      setChecking(false);
    }
  }

  const last = data?.last ?? null;

  return (
    <div>
      <PageHeader
        eyebrow="Monitoring / Uptime"
        title="Availability monitoring"
        description="Real checks against the published GitHub Pages site. Supabase runs a check every five minutes with pg_cron and pg_net, and records the result here."
        actions={
          <>
            <RangeTabs value={rangeDays} onChange={setRangeDays} />
            <button
              type="button"
              onClick={() => void checkNow()}
              disabled={checking || refreshing}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-ember/30 bg-ember/10 px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ember transition hover:border-ember/60 hover:bg-ember/15 disabled:opacity-60"
            >
              {checking ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <HeartPulse className="h-3.5 w-3.5" />}
              {checking ? "Checking…" : "Run check now"}
            </button>
            <button
              type="button"
              onClick={() => void load(rangeDays, true)}
              disabled={refreshing}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </>
        }
      />

      {loading && !data ? (
        <Panel>
          <LoadingState label="Loading uptime checks" />
        </Panel>
      ) : !data ? (
        <Panel>
          <ErrorState message={error || "Uptime data is unavailable."} onRetry={() => void load(rangeDays)} />
        </Panel>
      ) : (
        <div className="space-y-5">
          {data.sampleCount === 0 && (
            <div className="flex flex-col gap-3 rounded-xl border border-amber/25 bg-amber/[0.07] px-4 py-4 text-[0.76rem] leading-relaxed text-amber sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">No uptime samples exist yet.</p>
                <p className="mt-1 text-amber/80">
                  Install <code className="text-paper">supabase/schema.sql</code> and make sure the{" "}
                  <code className="text-paper">pg_cron</code> and <code className="text-paper">pg_net</code>{" "}
                  extensions are enabled. The scheduled check runs every five minutes, or you can run one now.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void checkNow()}
                disabled={checking}
                className="btn btn-outline shrink-0 !border-amber/30 !min-h-9 !px-4 !text-[0.6rem] !text-amber"
              >
                {checking ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
                Run first check
              </button>
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Current status"
              value={last ? last.status.toUpperCase() : "—"}
              hint={last ? `Last checked ${formatRelativeTime(last.checkedAt)}` : "Waiting for a real check"}
              icon={HeartPulse}
              tone={last ? statusTone(last.status) : "default"}
            />
            <StatCard
              label="Availability"
              value={data.availability === null ? "—" : formatPercent(data.availability, 2)}
              hint={`${formatNumber(data.sampleCount)} checks · last ${data.rangeDays} days`}
              icon={Activity}
              tone={
                data.availability === null
                  ? "default"
                  : data.availability >= 99
                    ? "success"
                    : data.availability >= 95
                      ? "warning"
                      : "danger"
              }
            />
            <StatCard
              label="Average response"
              value={data.averageResponseMs === null ? "—" : `${formatNumber(data.averageResponseMs)} ms`}
              hint="Round-trip time including network"
              icon={Timer}
              tone="ion"
            />
            <StatCard
              label="Last response"
              value={last ? `${formatNumber(last.responseTimeMs)} ms` : "—"}
              hint={last ? "Published site HTML response" : "No measurements yet"}
              icon={Clock}
              tone="ember"
            />
          </div>

          <Panel as="section">
            <PanelHeader
              title="Daily checks"
              description={`Up, degraded and down checks per UTC day for the last ${data.rangeDays} days.`}
            />
            <div className="px-5 pb-5">
              <UptimeBars data={data.series} />
            </div>
          </Panel>

          <Panel as="section">
            <PanelHeader
              title="Recent checks"
              description="Newest first. Each row is a real HTTP request made from Supabase."
              action={
                data.sampleCount > 0 ? (
                  <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-dim">
                    Latest {Math.min(50, data.samples.length)}
                  </span>
                ) : undefined
              }
            />
            {data.samples.length === 0 ? (
              <EmptyState
                title="No checks recorded yet"
                description="Run a check now, or apply the schema so Supabase schedules them automatically."
                icon={<HeartPulse className="h-5 w-5" />}
              />
            ) : (
              <div className="overflow-x-auto border-t border-white/[0.07]">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">
                      <th className="px-5 py-3 font-medium">Checked at</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Response</th>
                      <th className="px-4 py-3 font-medium">Source</th>
                      <th className="px-5 py-3 font-medium">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {data.samples.slice(0, 50).map((sample) => (
                      <tr key={sample.id} className="transition hover:bg-white/[0.02]">
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[0.64rem] text-muted">
                          {formatDateTime(sample.checkedAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge tone={statusTone(sample.status)} dot>
                            {sample.status}
                          </StatusBadge>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[0.68rem] text-paper/80">
                          {formatNumber(sample.responseTimeMs)} ms
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[0.62rem] text-dim">{sample.source}</td>
                        <td className="max-w-[20rem] px-5 py-3.5 text-[0.7rem] text-dim">
                          {sample.error ? (
                            <span className="text-danger">{sample.error}</span>
                          ) : (
                            <span className="truncate font-mono text-[0.62rem]">
                              {typeof sample.details.url === "string" ? sample.details.url : "OK"}
                              {typeof sample.details.statusCode === "number"
                                ? ` · HTTP ${sample.details.statusCode}`
                                : ""}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-dim">
            <ExternalLink className="h-3 w-3" />
            Checks target the public site URL as an external visitor, independent of Supabase.
          </div>
        </div>
      )}
    </div>
  );
}
