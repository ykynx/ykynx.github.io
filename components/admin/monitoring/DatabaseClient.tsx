"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, HardDrive, Layers, RefreshCw, Server, Users } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { StatCard } from "@/components/admin/StatCard";
import { ErrorState, LoadingState } from "@/components/admin/States";
import { getDatabaseStats } from "@/lib/admin";
import type { DatabaseStats } from "@/lib/types";
import { formatBytes, formatNumber, formatRelativeTime } from "@/lib/utils";

const TABLE_LABELS: Record<string, string> = {
  site_settings: "Site settings",
  projects: "Projects",
  goals: "Goals",
  social_links: "Social links",
  journal_posts: "Journal posts",
  creative_works: "Creative works",
  messages: "Messages",
  media: "Media records",
  content_backups: "Content backups",
  analytics_sessions: "Analytics sessions",
  analytics_pageviews: "Analytics page views",
  web_vitals: "Web Vitals samples",
  uptime_samples: "Uptime samples",
  error_events: "Error events",
  activity_logs: "Activity logs",
  notifications: "Notifications",
};

export function DatabaseClient() {
  const [data, setData] = useState<DatabaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      setData(await getDatabaseStats());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Database statistics are unavailable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  return (
    <div>
      <PageHeader
        eyebrow="Monitoring / Database"
        title="Database & storage"
        description="Live PostgreSQL and Supabase Storage statistics returned by the admin-only database function. No connection string or credential ever reaches the browser."
        actions={
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      {loading && !data ? (
        <Panel>
          <LoadingState label="Reading database statistics" />
        </Panel>
      ) : !data ? (
        <Panel>
          <ErrorState message={error || "Database statistics are unavailable."} onRetry={() => void load(false)} />
        </Panel>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Database size"
              value={formatBytes(data.databaseBytes)}
              hint="Current Postgres database allocation"
              icon={Database}
              tone="ember"
            />
            <StatCard
              label="Media storage"
              value={formatBytes(data.mediaBytes)}
              hint={`${formatNumber(data.mediaObjects)} objects in the public media bucket`}
              icon={HardDrive}
              tone="ion"
            />
            <StatCard
              label="Connections"
              value={`${formatNumber(data.connections)} / ${formatNumber(data.maxConnections)}`}
              hint="Active connections against server limit"
              icon={Users}
              tone="success"
            />
            <StatCard
              label="PostgreSQL"
              value={
                <span className="font-mono text-[1.15rem] tracking-[-0.02em]">{data.serverVersion || "—"}</span>
              }
              hint="Server version reported by Postgres"
              icon={Server}
              tone="warning"
            />
          </div>

          <Panel as="section">
            <PanelHeader
              title="Table row counts"
              description={`Counts reflect real rows visible to the owner. Updated ${formatRelativeTime(data.generatedAt)}.`}
              action={<Layers className="h-4 w-4 text-dim" />}
            />
            <div className="grid gap-px border-t border-white/[0.07] bg-white/[0.05] sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(data.counts).map(([table, count]) => (
                <div key={table} className="bg-[#0b0e12] px-5 py-4">
                  <p className="text-[0.72rem] text-muted">{TABLE_LABELS[table] || table}</p>
                  <p className="mt-2 text-[1.35rem] font-semibold leading-none tracking-[-0.03em] text-paper">
                    {formatNumber(count)}
                  </p>
                  <p className="mt-2 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-dim">
                    public.{table}
                  </p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-4">
            <p className="text-[0.72rem] leading-relaxed text-dim">
              <span className="text-paper/80">Provider responsibility.</span> Full database
              backups, point-in-time recovery and infrastructure metrics are managed by Supabase
              according to your project plan and appear in the Supabase dashboard. This page
              reports live database statistics; application-level JSON content backups are
              available under Security → Backups.
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
}
