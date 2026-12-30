"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, RefreshCw, RotateCcw, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ConfirmDialog } from "@/components/admin/Modal";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { useToast } from "@/components/admin/ToastProvider";
import { deleteErrorEvent, getErrors, setErrorResolved } from "@/lib/admin";
import type { ErrorEvent } from "@/lib/types";
import { cn, formatDateTime, formatNumber, formatRelativeTime } from "@/lib/utils";

function severityTone(severity: string) {
  if (severity === "critical" || severity === "error") return "danger" as const;
  if (severity === "warning") return "warning" as const;
  return "info" as const;
}

export function ErrorsClient() {
  const [rangeDays, setRangeDays] = useState(30);
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [errors, setErrors] = useState<ErrorEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ErrorEvent | null>(null);
  const [busyId, setBusyId] = useState("");
  const { toast } = useToast();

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
        const rows = await getErrors({
          rangeDays,
          severity: severity || undefined,
          status: status === "all" ? undefined : status,
          query: query || undefined,
        });
        setErrors(rows);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Error events could not be loaded.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [rangeDays, severity, status, query],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  async function toggleResolved(event: ErrorEvent) {
    const resolve = !event.resolvedAt;
    setBusyId(event.id);
    try {
      await setErrorResolved(event.id, resolve);
      toast(resolve ? "Error marked as resolved." : "Error reopened.");
      await load(true);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update the error.", "error");
    } finally {
      setBusyId("");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    try {
      await deleteErrorEvent(pendingDelete.id);
      toast("Error event deleted.");
      setPendingDelete(null);
      await load(true);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete the error.", "error");
    } finally {
      setBusyId("");
    }
  }

  const openCount = errors.filter((event) => !event.resolvedAt).length;
  const resolvedCount = errors.length - openCount;
  const last24h = errors.filter((event) => event.createdAt >= Date.now() - 86_400_000).length;

  return (
    <div>
      <PageHeader
        eyebrow="Monitoring / Errors"
        title="Error tracking"
        description="Application errors reported by public error boundaries and screens, captured with severity, route, timestamp and stack trace."
        actions={
          <>
            <RangeTabs value={rangeDays} onChange={setRangeDays} />
            <button
              type="button"
              onClick={() => void load(true)}
              disabled={refreshing}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </>
        }
      />

      <Panel className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_10rem_10rem]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dim" />
            <input
              type="search"
              className="admin-input !pl-9"
              placeholder="Search error messages…"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search error messages"
            />
          </div>
          <select
            className="admin-input"
            value={severity}
            onChange={(event) => setSeverity(event.target.value)}
            aria-label="Filter by severity"
          >
            <option value="">All severities</option>
            <option value="critical">Critical</option>
            <option value="error">Error</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>
          <select
            className="admin-input"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </Panel>

      <div className="mb-5 grid gap-3.5 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim">Open · shown</p>
          <p className="mt-2 text-[1.7rem] font-semibold leading-none tracking-[-0.03em] text-paper">
            {formatNumber(openCount)}
          </p>
        </Panel>
        <Panel className="p-4">
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim">Resolved · shown</p>
          <p className="mt-2 text-[1.7rem] font-semibold leading-none tracking-[-0.03em] text-paper">
            {formatNumber(resolvedCount)}
          </p>
        </Panel>
        <Panel className="p-4">
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim">Last 24 hours · shown</p>
          <p className="mt-2 text-[1.7rem] font-semibold leading-none tracking-[-0.03em] text-paper">
            {formatNumber(last24h)}
          </p>
        </Panel>
      </div>

      <Panel as="section">
        <PanelHeader
          title="Error events"
          description={
            errors.length > 0
              ? `${errors.length} event${errors.length === 1 ? "" : "s"} in the current view. Counts above describe the filtered list, capped at the newest 200 events.`
              : "Grouped by individual occurrence, newest first."
          }
        />
        {loading ? (
          <LoadingState label="Loading error events" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load(false)} />
        ) : errors.length === 0 ? (
          <EmptyState
            title="No matching error events"
            description="When a public page hits an unexpected error, its boundary reports it here. This empty list means no matching events were recorded."
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
        ) : (
          <ul className="divide-y divide-white/[0.06] border-t border-white/[0.07]">
            {errors.map((event) => {
              const isOpen = expanded === event.id;
              return (
                <li key={event.id}>
                  <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                        event.severity === "warning"
                          ? "border-amber/25 bg-amber/10 text-amber"
                          : "border-danger/25 bg-danger/10 text-danger",
                      )}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge tone={severityTone(event.severity)}>{event.severity}</StatusBadge>
                        {event.resolvedAt ? (
                          <StatusBadge tone="success">Resolved</StatusBadge>
                        ) : (
                          <StatusBadge tone="danger" dot>
                            Open
                          </StatusBadge>
                        )}
                        {event.digest && (
                          <span className="font-mono text-[0.54rem] text-dim">digest {event.digest}</span>
                        )}
                      </div>
                      <p className="mt-2 break-words text-[0.84rem] font-medium leading-snug text-paper/90">
                        {event.message}
                      </p>
                      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-dim">
                        <span>{formatRelativeTime(event.createdAt)}</span>
                        <span>{formatDateTime(event.createdAt)}</span>
                        {event.route && <span className="normal-case tracking-normal">{event.route}</span>}
                        <span>{event.source}</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleResolved(event)}
                        disabled={busyId === event.id}
                        className={cn(
                          "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[0.54rem] uppercase tracking-[0.1em] transition disabled:opacity-50",
                          event.resolvedAt
                            ? "border-white/10 text-muted hover:border-ember/40 hover:text-ember"
                            : "border-success/25 bg-success/10 text-success hover:bg-success/20",
                        )}
                      >
                        {event.resolvedAt ? (
                          <RotateCcw className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {event.resolvedAt ? "Reopen" : "Resolve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(event)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                        aria-label="Delete error event"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : event.id)}
                        aria-expanded={isOpen}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper"
                        aria-label={isOpen ? "Hide error details" : "Show error details"}
                      >
                        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")} />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-white/[0.06] bg-[#07090c] px-5 py-4 sm:pl-[4.25rem]">
                      <p className="font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">Stack trace</p>
                      {event.stack ? (
                        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/[0.06] bg-black/40 p-3 font-mono text-[0.66rem] leading-relaxed text-paper/70">
                          {event.stack}
                        </pre>
                      ) : (
                        <p className="mt-2 text-[0.72rem] text-dim">No stack trace was provided.</p>
                      )}
                      {Object.keys(event.metadata).length > 0 && (
                        <>
                          <p className="mt-4 font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">Metadata</p>
                          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/[0.06] bg-black/40 p-3 font-mono text-[0.64rem] leading-relaxed text-paper/65">
                            {JSON.stringify(event.metadata, null, 2)}
                          </pre>
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete this error event?"
        description="The event and its stack trace will be permanently removed from the database. This cannot be undone."
        confirmLabel="Delete event"
        busy={Boolean(pendingDelete && busyId === pendingDelete.id)}
      />
    </div>
  );
}
