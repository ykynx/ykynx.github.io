"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Globe2, Monitor, MousePointer2, RefreshCw, Users } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { StatCard } from "@/components/admin/StatCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { getRealtimeSummary } from "@/lib/admin";
import type { RealtimeSummary } from "@/lib/types";
import { formatNumber, formatRelativeTime } from "@/lib/utils";

export function RealtimeClient() {
  const [data, setData] = useState<RealtimeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (background = false) => {
    if (background) setRefreshing(true);
    try {
      const summary = await getRealtimeSummary();
      setData(summary);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Realtime data is unavailable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(true);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const visitors = data?.visitors ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Analytics / Realtime"
        title="Who is here right now"
        description="Active visitors from the last five minutes, polled every ten seconds. Page views are real events collected by the public site."
        actions={
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh now
          </button>
        }
      />

      {loading && !data ? (
        <Panel>
          <LoadingState label="Checking active visitors" />
        </Panel>
      ) : !data ? (
        <Panel>
          <ErrorState message={error || "Realtime data is unavailable."} onRetry={() => void load(false)} />
        </Panel>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted">
                Live · refreshes every 10 seconds
              </span>
            </div>
            <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-dim">
              Updated {formatRelativeTime(data.generatedAt)}
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <StatCard
              label="Active visitors"
              value={formatNumber(data.activeVisitors)}
              hint="Distinct visitor IDs in the last 5 minutes"
              icon={Users}
              tone="success"
            />
            <StatCard
              label="Active sessions"
              value={formatNumber(data.activeSessions)}
              hint="Sessions with at least one page view"
              icon={Activity}
              tone="ember"
            />
            <StatCard
              label="Top current page"
              value={
                visitors[0]?.path ? (
                  <span className="block truncate font-mono text-[1.05rem] tracking-[-0.02em]">
                    {visitors[0].path}
                  </span>
                ) : (
                  "—"
                )
              }
              hint="Most recently active session"
              icon={MousePointer2}
              tone="ion"
            />
          </div>

          <Panel as="section">
            <PanelHeader
              title="Active sessions"
              description="No IP addresses or personal identifiers are stored. Each row is a first-party session ID."
            />
            {visitors.length === 0 ? (
              <EmptyState
                title="No active visitors in the last five minutes"
                description="Open the public site in another browser to see a real session appear here within a few seconds."
                icon={<Globe2 className="h-5 w-5" />}
              />
            ) : (
              <div className="overflow-x-auto border-t border-white/[0.07]">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">
                      <th className="px-5 py-3 font-medium">Current page</th>
                      <th className="px-4 py-3 font-medium">Source</th>
                      <th className="px-4 py-3 font-medium">Device / browser</th>
                      <th className="px-4 py-3 font-medium">Country</th>
                      <th className="px-4 py-3 font-medium text-right">Views</th>
                      <th className="px-5 py-3 font-medium text-right">Last seen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {visitors.map((visitor) => (
                      <tr key={visitor.id} className="transition hover:bg-white/[0.02]">
                        <td className="max-w-[16rem] truncate px-5 py-3.5 font-mono text-[0.72rem] text-paper/85">
                          {visitor.path}
                        </td>
                        <td className="px-4 py-3.5 text-[0.76rem] text-muted">{visitor.source}</td>
                        <td className="px-4 py-3.5 text-[0.76rem] text-muted">
                          <span className="inline-flex items-center gap-2">
                            <Monitor className="h-3.5 w-3.5 text-dim" />
                            {visitor.deviceType} · {visitor.browser}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-[0.76rem] text-muted">{visitor.country}</td>
                        <td className="px-4 py-3.5 text-right font-mono text-[0.7rem] text-paper/80">
                          {formatNumber(visitor.pageviews)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-[0.62rem] text-dim">
                          {formatRelativeTime(visitor.lastSeenAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <p className="px-1 text-[0.7rem] leading-relaxed text-dim">
            Realtime is derived from page views in the last five minutes. A visitor who has
            closed the site disappears naturally as the window moves forward.
          </p>
        </div>
      )}
    </div>
  );
}
