"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ScrollText, Search } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { getLogs } from "@/lib/admin";
import type { ActivityLog } from "@/lib/types";
import { formatDateTime, formatRelativeTime } from "@/lib/utils";

function actionTone(action: string) {
  if (action.includes("delete")) return "danger" as const;
  if (action.includes("create")) return "success" as const;
  if (action.includes("auth") || action.startsWith("security")) return "info" as const;
  if (action.includes("publish")) return "ember" as const;
  return "neutral" as const;
}

const ENTITY_OPTIONS = [
  "project",
  "goal",
  "journal",
  "creative",
  "social",
  "message",
  "settings",
  "error",
  "backup",
  "admin",
  "security",
];

export function ActivityLogClient() {
  const [rangeDays, setRangeDays] = useState(30);
  const [entityType, setEntityType] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(
    async (background = false) => {
      if (background) setRefreshing(true);
      else setLoading(true);
      setLoadError("");
      try {
        setRows(
          await getLogs({
            rangeDays,
            entityType: entityType || undefined,
            query: query || undefined,
            limit: 250,
          }),
        );
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Activity logs could not be loaded.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [rangeDays, entityType, query],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  return (
    <div>
      <PageHeader
        eyebrow="Security / Activity"
        title="Activity log"
        description="An audit trail of administrator actions: content changes, settings updates, backups, security actions and sign-ins."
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

      <Panel className="mb-5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_12rem]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dim" />
              <input
                type="search"
                className="admin-input !pl-9"
                placeholder="Search action summaries…"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                aria-label="Search activity summaries"
              />
            </div>
            <select
              className="admin-input"
              value={entityType}
              onChange={(event) => setEntityType(event.target.value)}
              aria-label="Filter by entity type"
            >
              <option value="">All entity types</option>
              {ENTITY_OPTIONS.map((entity) => (
                <option key={entity} value={entity}>
                  {entity}
                </option>
              ))}
            </select>
          </div>
          <RangeTabs value={rangeDays} onChange={setRangeDays} />
        </div>
      </Panel>

      <Panel as="section">
        <PanelHeader
          title="Recorded actions"
          description={
            rows.length > 0
              ? `${rows.length} entries shown, newest first. Results are limited to the 250 most recent matching actions.`
              : "Each entry is written by the admin action that triggered it."
          }
          action={<ScrollText className="h-4 w-4 text-dim" />}
        />
        {loading ? (
          <LoadingState label="Loading activity" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load(false)} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No matching activity"
            description="Try a wider date range or clear the filters. Actions appear here as soon as they happen."
            icon={<ScrollText className="h-5 w-5" />}
          />
        ) : (
          <div className="overflow-x-auto border-t border-white/[0.07]">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">
                  <th className="px-5 py-3 font-medium">When</th>
                  <th className="px-4 py-3 font-medium">Administrator</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Summary</th>
                  <th className="px-5 py-3 font-medium">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {rows.map((entry) => (
                  <tr key={entry.id} className="transition hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span className="block font-mono text-[0.62rem] text-muted">{formatDateTime(entry.createdAt)}</span>
                      <span className="mt-0.5 block font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                        {formatRelativeTime(entry.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[0.74rem] text-paper/75">{entry.adminEmail || "System"}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge tone={actionTone(entry.action)}>{entry.action}</StatusBadge>
                    </td>
                    <td className="max-w-[26rem] px-4 py-3.5 text-[0.76rem] leading-relaxed text-paper/80">
                      {entry.summary}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[0.62rem] text-dim">
                      {entry.entityType || "—"}
                      {entry.entityId ? ` · ${entry.entityId.slice(0, 8)}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
