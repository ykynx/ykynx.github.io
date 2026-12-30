"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Layers, MousePointerClick, RefreshCw, Users } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { StatCard } from "@/components/admin/StatCard";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { TrafficChart } from "@/components/admin/Charts";
import { getAnalyticsSummary } from "@/lib/admin";
import type { AnalyticsSummary } from "@/lib/types";
import { formatNumber, formatPercent } from "@/lib/utils";

function ShareList({
  title,
  subtitle,
  items,
  emptyLabel,
}: {
  title: string;
  subtitle?: string;
  items: { label: string; sessions: number; share: number }[];
  emptyLabel: string;
}) {
  return (
    <Panel as="section" className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[0.9rem] font-semibold text-paper">{title}</h2>
          {subtitle && <p className="mt-1 text-[0.7rem] leading-relaxed text-dim">{subtitle}</p>}
        </div>
      </div>
      {items.length === 0 ? (
        <p className="py-8 text-center text-[0.74rem] text-dim">{emptyLabel}</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {items.slice(0, 7).map((item) => (
            <li key={item.label}>
              <div className="flex items-center justify-between gap-3 text-[0.76rem]">
                <span className="truncate text-paper/80">{item.label}</span>
                <span className="shrink-0 font-mono text-[0.6rem] text-muted">
                  {formatNumber(item.sessions)} · {formatPercent(item.share, 0)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ember/90 to-[#ffb199]"
                  style={{ width: `${Math.max(2, Math.min(100, item.share))}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function AnalyticsClient() {
  const [rangeDays, setRangeDays] = useState(30);
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (days: number, background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const summary = await getAnalyticsSummary(days);
      setData(summary);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Analytics could not be loaded.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(rangeDays, false);
  }, [load, rangeDays]);

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="Visitor traffic"
        description="First-party, privacy-conscious analytics stored in Supabase. Visitors, sessions and page views are counted separately, and no IP addresses are stored."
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
          <LoadingState label="Loading analytics" />
        </Panel>
      ) : !data ? (
        <Panel>
          <ErrorState message={error || "Analytics data is unavailable."} onRetry={() => void load(rangeDays)} />
        </Panel>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Page views"
              value={formatNumber(data.totals.pageviews)}
              hint={`Every public page load · ${data.rangeDays}d`}
              icon={Eye}
              tone="ember"
            />
            <StatCard
              label="Unique visitors"
              value={formatNumber(data.totals.visitors)}
              hint="Distinct first-party visitor IDs"
              icon={Users}
              tone="ion"
            />
            <StatCard
              label="Sessions"
              value={formatNumber(data.totals.sessions)}
              hint="Visits that reset after 30 minutes"
              icon={Layers}
              tone="success"
            />
            <StatCard
              label="Views per session"
              value={
                data.totals.sessions > 0
                  ? (data.totals.pageviews / data.totals.sessions).toFixed(2)
                  : "—"
              }
              hint="Page views divided by sessions"
              icon={MousePointerClick}
              tone="warning"
            />
          </div>

          <Panel as="section">
            <PanelHeader
              title="Traffic over time"
              description={`Daily page views and unique visitors for the last ${data.rangeDays} days (UTC).`}
            />
            <div className="px-5 pb-5">
              <TrafficChart data={data.series} />
            </div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-2">
            <ShareList
              title="Traffic sources"
              subtitle="First-touch source of each session."
              items={data.sources.map((item) => ({
                label: item.source,
                sessions: item.sessions,
                share: item.share,
              }))}
              emptyLabel="No sessions recorded in this range."
            />

            <Panel as="section" className="p-5">
              <h2 className="text-[0.9rem] font-semibold text-paper">Most visited pages</h2>
              <p className="mt-1 text-[0.7rem] text-dim">Ranked by page views in this range.</p>
              {data.topPages.length === 0 ? (
                <EmptyState title="No page views yet" description="Page popularity appears once traffic arrives." />
              ) : (
                <ol className="mt-4 divide-y divide-white/[0.06]">
                  {data.topPages.map((page, index) => (
                    <li key={page.path} className="flex items-center gap-3 py-3">
                      <span className="w-5 font-mono text-[0.58rem] text-dim">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-mono text-[0.72rem] text-paper/80">
                        {page.path}
                      </span>
                      <div className="text-right">
                        <span className="block font-mono text-[0.7rem] text-paper">{formatNumber(page.views)}</span>
                        <span className="block font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                          {formatNumber(page.visitors)} visitors
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>

            <ShareList
              title="Geography"
              subtitle="Country comes from a coarse proxy header when available. Unknown means no geo header was sent; no IP is stored."
              items={data.countries.map((item) => ({
                label: item.country,
                sessions: item.sessions,
                share: item.share,
              }))}
              emptyLabel="No geographic data recorded in this range."
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-1 lg:grid-cols-1">
              <ShareList
                title="Devices"
                subtitle="Session-level device classification."
                items={data.devices.map((item) => ({
                  label: item.deviceType,
                  sessions: item.sessions,
                  share: item.share,
                }))}
                emptyLabel="No device data yet."
              />
              <ShareList
                title="Browsers"
                subtitle="Session-level browser classification."
                items={data.browsers.map((item) => ({
                  label: item.browser,
                  sessions: item.sessions,
                  share: item.share,
                }))}
                emptyLabel="No browser data yet."
              />
            </div>
          </div>

          <Panel className="p-4">
            <p className="text-[0.72rem] leading-relaxed text-dim">
              <span className="text-paper/80">How these numbers work.</span> A visitor is a
              browser with a persistent first-party ID. A session begins on the first page view
              and resets after 30 minutes of inactivity. A page view is one public page load.
              Analytics collection is skipped by automated browsers and is blocked when Supabase
              is not configured, in which case every metric here honestly reads zero.
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
}
