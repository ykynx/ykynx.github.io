"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BellRing,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  FileText,
  FolderKanban,
  HeartPulse,
  Image as ImageIcon,
  Info,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Target,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { TrafficChart } from "@/components/admin/Charts";
import { getOverviewData } from "@/lib/admin";
import type { OverviewData } from "@/lib/types";
import { formatNumber, formatPercent, formatRelativeTime } from "@/lib/utils";

type LoadState = {
  data: OverviewData | null;
  error: string;
  loading: boolean;
  refreshing: boolean;
};

const QUICK_ACTIONS = [
  {
    href: "/admin/projects?new=1",
    label: "Create project",
    description: "Add a new project to the portfolio",
    icon: FolderKanban,
    tone: "text-ember border-ember/25 bg-ember/10",
  },
  {
    href: "/admin/goals?new=1",
    label: "Add goal",
    description: "Write a new personal goal",
    icon: Target,
    tone: "text-ion border-ion/20 bg-ion/10",
  },
  {
    href: "/admin/content/journal?new=1",
    label: "Write journal entry",
    description: "Start a new draft or publish",
    icon: FileText,
    tone: "text-success border-success/25 bg-success/10",
  },
  {
    href: "/admin/content/profile",
    label: "Edit personal information",
    description: "Name, biography, interests and more",
    icon: User,
    tone: "text-amber border-amber/25 bg-amber/10",
  },
];

function websiteStatusMeta(status: OverviewData["system"]["website"]["status"]) {
  if (status === "up") return { label: "Operational", tone: "success" as const, Icon: CheckCircle2 };
  if (status === "degraded") return { label: "Degraded", tone: "warning" as const, Icon: AlertTriangle };
  if (status === "down") return { label: "Unavailable", tone: "danger" as const, Icon: XCircle };
  return { label: "Not measured yet", tone: "neutral" as const, Icon: Clock };
}

function changeIcon(type: string) {
  if (type === "project") return FolderKanban;
  if (type === "goal") return Target;
  if (type === "journal") return FileText;
  return ImageIcon;
}

export function DashboardClient() {
  const [rangeDays, setRangeDays] = useState(30);
  const [state, setState] = useState<LoadState>({
    data: null,
    error: "",
    loading: true,
    refreshing: false,
  });
  const requestId = useRef(0);

  const load = useCallback(
    async (days: number, background = false) => {
      const id = (requestId.current += 1);
      setState((current) => ({
        ...current,
        loading: current.data === null,
        refreshing: background || current.data !== null,
        error: background ? current.error : "",
      }));
      try {
        const data = await getOverviewData(days);
        if (id !== requestId.current) return;
        setState({ data, error: "", loading: false, refreshing: false });
      } catch (error) {
        if (id !== requestId.current) return;
        setState((current) => ({
          ...current,
          loading: false,
          refreshing: false,
          error: error instanceof Error ? error.message : "The dashboard data could not be loaded.",
        }));
      }
    },
    [],
  );

  useEffect(() => {
    void load(rangeDays, false);
  }, [load, rangeDays]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(rangeDays, true);
    }, 45_000);
    return () => window.clearInterval(timer);
  }, [load, rangeDays]);

  const data = state.data;
  const website = websiteStatusMeta(data?.system.website.status || "unknown");

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Your universe at a glance"
        description="Real content, traffic and system signals from the live site and its Supabase backend. Nothing on this page is sampled or invented."
        actions={
          <>
            <RangeTabs value={rangeDays} onChange={setRangeDays} options={[7, 30, 90]} />
            <button
              type="button"
              onClick={() => void load(rangeDays, true)}
              disabled={state.refreshing}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${state.refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </>
        }
      />

      {state.loading && !data ? (
        <Panel>
          <LoadingState label="Loading dashboard" />
        </Panel>
      ) : !data ? (
        <Panel>
          <ErrorState
            title="Dashboard data is unavailable"
            message={state.error || "The backend did not return dashboard data."}
            onRetry={() => void load(rangeDays, false)}
          />
        </Panel>
      ) : (
        <div className="space-y-5">
          {state.error && (
            <div className="flex items-start gap-3 rounded-xl border border-amber/25 bg-amber/[0.07] px-4 py-3 text-[0.76rem] leading-relaxed text-amber">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="flex-1">
                Showing the last successful refresh. The latest refresh failed: {state.error}
              </p>
              <button
                type="button"
                onClick={() => void load(rangeDays, true)}
                className="shrink-0 font-mono text-[0.56rem] uppercase tracking-[0.12em] underline underline-offset-4"
              >
                Retry
              </button>
            </div>
          )}

          {/* KPI row */}
          <section aria-label="Key metrics" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Total visitors"
              value={formatNumber(data.analytics.totals.visitors)}
              hint={`${formatNumber(data.analytics.totals.sessions)} sessions · ${data.rangeDays}-day range`}
              icon={Users}
              tone="ember"
            />
            <StatCard
              label="Page views"
              value={formatNumber(data.analytics.totals.pageviews)}
              hint={`Views across all public pages · ${data.rangeDays}d`}
              icon={Eye}
              tone="ion"
            />
            <StatCard
              label="Active visitors"
              value={formatNumber(data.realtime.activeVisitors)}
              hint={`Last 5 minutes · ${data.realtime.activeSessions} active sessions`}
              icon={Activity}
              tone="success"
            />
            <StatCard
              label="Website uptime"
              value={data.uptime.availability === null ? "—" : formatPercent(data.uptime.availability)}
              hint={
                data.uptime.availability === null
                  ? "Waiting for the first uptime check"
                  : `30-day availability · ${formatNumber(data.uptime.sampleCount)} checks`
              }
              icon={HeartPulse}
              tone={
                data.uptime.availability === null
                  ? "default"
                  : data.uptime.availability >= 99
                    ? "success"
                    : data.uptime.availability >= 95
                      ? "warning"
                      : "danger"
              }
            />
            <StatCard
              label="Total projects"
              value={formatNumber(data.counts.projects)}
              hint={`${data.counts.publishedProjects} published · ${data.counts.featuredProjects} featured`}
              icon={FolderKanban}
              tone="warning"
            />
          </section>

          {/* Analytics + side column */}
          <div className="grid gap-5 xl:grid-cols-12">
            <Panel className="overflow-hidden xl:col-span-8" as="section">
              <PanelHeader
                title="Visitor traffic"
                description={`Page views and unique visitors over the last ${data.rangeDays} days. Hover or use arrow keys on the chart to inspect a day.`}
                action={
                  <Link
                    href="/admin/analytics"
                    className="inline-flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-muted transition hover:text-ember"
                  >
                    Full analytics
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                }
              />
              <div className="px-5 pb-5">
                <TrafficChart data={data.analytics.series} />
              </div>

              <div className="grid border-t border-white/[0.07] md:grid-cols-2">
                <div className="border-b border-white/[0.07] p-5 md:border-b-0 md:border-r">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[0.82rem] font-semibold text-paper">Traffic sources</h3>
                    <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-dim">
                      Sessions
                    </span>
                  </div>
                  {data.analytics.sources.length === 0 ? (
                    <EmptyState
                      title="No sessions recorded"
                      description="Referral sources will appear after the first tracked visit."
                      icon={<BarChart3 className="h-5 w-5" />}
                    />
                  ) : (
                    <ul className="mt-4 space-y-3.5">
                      {data.analytics.sources.slice(0, 6).map((source) => (
                        <li key={source.source}>
                          <div className="flex items-center justify-between gap-3 text-[0.76rem]">
                            <span className="truncate text-paper/80">{source.source}</span>
                            <span className="shrink-0 font-mono text-[0.62rem] text-muted">
                              {formatNumber(source.sessions)} · {formatPercent(source.share, 0)}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-ember to-[#ffb199]"
                              style={{ width: `${Math.max(2, Math.min(100, source.share))}%` }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[0.82rem] font-semibold text-paper">Popular pages</h3>
                    <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-dim">
                      Views
                    </span>
                  </div>
                  {data.analytics.topPages.length === 0 ? (
                    <EmptyState
                      title="No page views yet"
                      description="The pages visitors open most will be ranked here."
                      icon={<Eye className="h-5 w-5" />}
                    />
                  ) : (
                    <ol className="mt-3 divide-y divide-white/[0.06]">
                      {data.analytics.topPages.slice(0, 6).map((page, index) => (
                        <li key={page.path} className="flex items-center gap-3 py-2.5">
                          <span className="w-4 shrink-0 font-mono text-[0.56rem] text-dim">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-mono text-[0.68rem] text-paper/75">
                            {page.path}
                          </span>
                          <span className="shrink-0 font-mono text-[0.62rem] text-paper/80">
                            {formatNumber(page.views)}
                          </span>
                          <span className="hidden shrink-0 font-mono text-[0.56rem] text-dim sm:inline">
                            {formatNumber(page.visitors)} unique
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </Panel>

            <div className="space-y-5 xl:col-span-4">
              <Panel as="section" className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[0.9rem] font-semibold text-paper">System status</h2>
                    <p className="mt-1 text-[0.7rem] text-dim">Live checks, not estimates.</p>
                  </div>
                  <ShieldCheck className="h-4 w-4 text-dim" />
                </div>

                <ul className="mt-5 space-y-3">
                  <li className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted">
                        <Server className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.76rem] font-medium text-paper/90">Website availability</p>
                        <p className="mt-0.5 text-[0.66rem] leading-relaxed text-dim">
                          {data.system.website.checkedAt
                            ? `${formatRelativeTime(data.system.website.checkedAt)}${
                                data.system.website.responseTimeMs !== null
                                  ? ` · ${formatNumber(data.system.website.responseTimeMs)} ms`
                                  : ""
                              }`
                            : "No uptime checks recorded yet"}
                        </p>
                      </div>
                    </div>
                    <StatusBadge tone={website.tone} dot>
                      {website.label}
                    </StatusBadge>
                  </li>

                  <li className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted">
                        <Database className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.76rem] font-medium text-paper/90">Database connection</p>
                        <p className="mt-0.5 text-[0.66rem] leading-relaxed text-dim">
                          Supabase Postgres
                          {data.system.database.latencyMs !== null
                            ? ` · ${formatNumber(data.system.database.latencyMs)} ms round-trip`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <StatusBadge tone={data.system.database.connected ? "success" : "danger"} dot>
                      {data.system.database.connected ? "Connected" : "Offline"}
                    </StatusBadge>
                  </li>

                  <li className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted">
                        <Activity className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.76rem] font-medium text-paper/90">API health</p>
                        <p className="mt-0.5 text-[0.66rem] leading-relaxed text-dim">{data.system.api.message}</p>
                      </div>
                    </div>
                    <StatusBadge tone={data.system.api.healthy ? "success" : "danger"} dot>
                      {data.system.api.healthy ? "Healthy" : "Issue"}
                    </StatusBadge>
                  </li>

                  <li className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted">
                        <AlertTriangle className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[0.76rem] font-medium text-paper/90">Application errors</p>
                        <p className="mt-0.5 text-[0.66rem] leading-relaxed text-dim">
                          {formatNumber(data.system.errors.last24h)} in the last 24 hours
                        </p>
                      </div>
                    </div>
                    <StatusBadge
                      tone={data.system.errors.unresolved > 0 ? "danger" : "success"}
                      dot
                    >
                      {data.system.errors.unresolved > 0
                        ? `${formatNumber(data.system.errors.unresolved)} open`
                        : "None open"}
                    </StatusBadge>
                  </li>
                </ul>

                <Link
                  href="/admin/monitoring/performance"
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-muted transition hover:text-ember"
                >
                  Open monitoring
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </Panel>

              <Panel as="section" className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[0.9rem] font-semibold text-paper">Quick actions</h2>
                    <p className="mt-1 text-[0.7rem] text-dim">Jump straight into creating something.</p>
                  </div>
                  <Plus className="h-4 w-4 text-dim" />
                </div>
                <div className="mt-4 grid gap-2">
                  {QUICK_ACTIONS.map((action) => (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 transition hover:border-white/[0.14] hover:bg-white/[0.045]"
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${action.tone}`}>
                        <action.icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.76rem] font-medium text-paper/90">{action.label}</span>
                        <span className="mt-0.5 block text-[0.66rem] leading-snug text-dim">{action.description}</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-dim transition group-hover:text-ember" />
                    </Link>
                  ))}
                </div>
              </Panel>
            </div>
          </div>

          {/* Recent activity */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel as="section">
              <PanelHeader
                title="Recently edited"
                description="The latest changes across projects, goals, journal entries and creative work."
                action={
                  <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-dim">
                    Content
                  </span>
                }
              />
              {data.recentChanges.length === 0 ? (
                <EmptyState
                  title="No content yet"
                  description="Create a project, goal or journal entry and it will appear here."
                  action={
                    <Link href="/admin/projects?new=1" className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]">
                      <Plus className="h-3.5 w-3.5" />
                      Create project
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  {data.recentChanges.map((change) => {
                    const Icon = changeIcon(change.type);
                    return (
                      <li key={`${change.type}-${change.id}`}>
                        <Link
                          href={change.href}
                          className="group flex items-center gap-3 px-5 py-3 transition hover:bg-white/[0.025]"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted transition group-hover:border-ember/30 group-hover:text-ember">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.78rem] text-paper/85">{change.title}</span>
                            <span className="mt-0.5 block font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
                              {change.type} · updated {formatRelativeTime(change.updatedAt)}
                            </span>
                          </span>
                          <Pencil className="h-3.5 w-3.5 shrink-0 text-dim transition group-hover:text-ember" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            <Panel as="section">
              <PanelHeader
                title="Recent activity"
                description="The latest administrator actions recorded by the Control Center."
                action={
                  <Link
                    href="/admin/security/activity"
                    className="inline-flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-muted transition hover:text-ember"
                  >
                    Full log
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                }
              />
              {data.recentActivity.length === 0 ? (
                <EmptyState
                  title="No admin actions yet"
                  description="Content edits, sign-ins and settings changes are logged here."
                  icon={<BellRing className="h-5 w-5" />}
                />
              ) : (
                <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  {data.recentActivity.map((entry) => (
                    <li key={entry.id} className="flex items-start gap-3 px-5 py-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] font-mono text-[0.5rem] text-muted">
                        {entry.action.split(".")[0]?.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.78rem] leading-snug text-paper/85">{entry.summary}</p>
                        <p className="mt-1 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
                          {entry.adminEmail || "System"} · {formatRelativeTime(entry.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-dim">
            <Info className="h-3 w-3" />
            Snapshot generated {formatRelativeTime(data.generatedAt)} · visitors, sessions and page
            views are counted separately · range {data.rangeDays} days
          </p>
        </div>
      )}
    </div>
  );
}
