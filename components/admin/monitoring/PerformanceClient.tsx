"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Gauge, RefreshCw, Timer } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { getVitalsSummary } from "@/lib/admin";
import type { VitalsSummary } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

const METRIC_ORDER = ["LCP", "INP", "CLS", "FCP", "TTFB"];

const METRIC_INFO: Record<string, { label: string; description: string }> = {
  LCP: { label: "Largest Contentful Paint", description: "Loading performance of the main content" },
  INP: { label: "Interaction to Next Paint", description: "Responsiveness to visitor input" },
  CLS: { label: "Cumulative Layout Shift", description: "Visual stability while the page loads" },
  FCP: { label: "First Contentful Paint", description: "Time until the first content is painted" },
  TTFB: { label: "Time to First Byte", description: "Server response time for the document" },
};

function formatVital(metric: string, value: number): string {
  if (metric === "CLS") return value.toFixed(3);
  return `${Math.round(value)} ms`;
}

export function PerformanceClient() {
  const [rangeDays, setRangeDays] = useState(30);
  const [data, setData] = useState<VitalsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (days: number, background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const summary = await getVitalsSummary(days);
      setData(summary);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Performance data is unavailable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(rangeDays, false);
  }, [load, rangeDays]);

  const orderedMetrics = data
    ? [...data.metrics].sort(
        (a, b) => METRIC_ORDER.indexOf(a.metric) - METRIC_ORDER.indexOf(b.metric),
      )
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Monitoring / Performance"
        title="Core Web Vitals"
        description="Real measurements reported by visitors' browsers through the web-vitals library and stored in Supabase. Values are 75th percentiles for the selected range."
        actions={
          <>
            <RangeTabs value={rangeDays} onChange={setRangeDays} />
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
          <LoadingState label="Loading performance data" />
        </Panel>
      ) : !data ? (
        <Panel>
          <ErrorState message={error || "Performance data is unavailable."} onRetry={() => void load(rangeDays)} />
        </Panel>
      ) : data.sampleCount === 0 ? (
        <Panel>
          <EmptyState
            title="No real-user measurements in this range"
            description="Web Vitals are collected only when visitors browse the public site with Supabase configured. Open the published site in a browser to generate the first samples."
            icon={<Gauge className="h-5 w-5" />}
          />
        </Panel>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
            {orderedMetrics.map((metric) => {
              const info = METRIC_INFO[metric.metric] || { label: metric.metric, description: "" };
              const total = Math.max(1, metric.samples);
              const good = (metric.good / total) * 100;
              const needs = (metric.needsImprovement / total) * 100;
              const poor = (metric.poor / total) * 100;
              return (
                <Panel key={metric.metric} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-ember">
                        {metric.metric}
                      </p>
                      <p className="mt-1 text-[0.72rem] leading-snug text-muted">{info.label}</p>
                    </div>
                    <Timer className="h-4 w-4 shrink-0 text-dim" />
                  </div>
                  <p className="mt-5 text-[2rem] font-semibold leading-none tracking-[-0.04em] text-paper">
                    {formatVital(metric.metric, metric.p75)}
                  </p>
                  <p className="mt-1.5 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
                    p75 · {metric.samples} {metric.samples === 1 ? "sample" : "samples"}
                  </p>
                  <div className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <span className="bg-success" style={{ width: `${good}%` }} />
                    <span className="bg-amber" style={{ width: `${needs}%` }} />
                    <span className="bg-danger" style={{ width: `${poor}%` }} />
                  </div>
                  <div className="mt-2 flex justify-between font-mono text-[0.5rem] uppercase tracking-[0.1em] text-dim">
                    <span>{metric.good} good</span>
                    <span>{metric.needsImprovement} ok</span>
                    <span>{metric.poor} poor</span>
                  </div>
                </Panel>
              );
            })}
          </div>

          <Panel as="section">
            <PanelHeader
              title="Recent measurements"
              description={`The latest ${data.recent.length} of ${data.sampleCount} samples in the last ${data.rangeDays} days.`}
            />
            <div className="overflow-x-auto border-t border-white/[0.07]">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">
                    <th className="px-5 py-3 font-medium">Metric</th>
                    <th className="px-4 py-3 font-medium">Value</th>
                    <th className="px-4 py-3 font-medium">Rating</th>
                    <th className="px-4 py-3 font-medium">Page</th>
                    <th className="px-5 py-3 text-right font-medium">Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {data.recent.map((sample) => (
                    <tr key={sample.id} className="transition hover:bg-white/[0.02]">
                      <td className="px-5 py-3 font-mono text-[0.68rem] text-ember">{sample.metric}</td>
                      <td className="px-4 py-3 font-mono text-[0.72rem] text-paper/85">
                        {formatVital(sample.metric, sample.value)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          tone={
                            sample.rating === "good"
                              ? "success"
                              : sample.rating === "poor"
                                ? "danger"
                                : "warning"
                          }
                        >
                          {sample.rating || "unknown"}
                        </StatusBadge>
                      </td>
                      <td className="max-w-[15rem] truncate px-4 py-3 font-mono text-[0.68rem] text-muted">
                        {sample.path}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[0.6rem] text-dim">
                        {formatRelativeTime(sample.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-[0.72rem] leading-relaxed text-dim">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
            <p>
              These are only measurements the published site has actually reported. If the
              list is short or a metric is missing, it is because no visitor has produced that
              sample yet — values are never estimated or backfilled.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
