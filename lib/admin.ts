import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "./supabase";
import { normalizeSettings, toMs } from "./mappers";
import type {
  ActivityLog,
  AnalyticsSummary,
  BackupRecord,
  DatabaseStats,
  ErrorEvent,
  LoginEvent,
  NotificationItem,
  OverviewData,
  RecentChange,
  RealtimeSummary,
  SiteSettings,
  UptimeSample,
  UptimeSummary,
  VitalsSummary,
} from "./types";

type Row = Record<string, unknown>;

export function requireClient(): SupabaseClient {
  const client = getSupabaseBrowserClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured in this build. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then rebuild.",
    );
  }
  return client;
}

export function errorMessage(error: unknown): string {
  if (!error) return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && "message" in error) {
    return String((error as { message?: unknown }).message || "Unknown error");
  }
  return "Unknown error";
}

function asRow(value: unknown): Row {
  return value && typeof value === "object" ? (value as Row) : {};
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function mapActivity(row: Row): ActivityLog {
  return {
    id: str(row.id),
    adminId: row.admin_id ? str(row.admin_id) : null,
    adminEmail: str(row.admin_email),
    action: str(row.action),
    entityType: str(row.entity_type),
    entityId: row.entity_id ? String(row.entity_id) : null,
    summary: str(row.summary),
    metadata: asRow(row.metadata),
    createdAt: toMs(row.created_at),
  };
}

export function mapNotification(row: Row): NotificationItem {
  return {
    id: str(row.id),
    type: str(row.type, "system"),
    severity: str(row.severity, "info"),
    title: str(row.title, "Notification"),
    body: str(row.body),
    link: str(row.link),
    readAt: row.read_at ? toMs(row.read_at) : null,
    createdAt: toMs(row.created_at),
  };
}

export function mapUptimeSample(row: Row): UptimeSample {
  const rawStatus = str(row.status, "down");
  const status: UptimeSample["status"] =
    rawStatus === "up" || rawStatus === "degraded" ? rawStatus : "down";
  return {
    id: numberValue(row.id),
    checkedAt: toMs(row.checked_at),
    status,
    responseTimeMs: numberValue(row.response_time_ms),
    source: str(row.source, "manual"),
    details: asRow(row.details),
    error: str(row.error),
  };
}

export function mapErrorEvent(row: Row): ErrorEvent {
  const rawSeverity = str(row.severity, "error");
  const severity: ErrorEvent["severity"] =
    rawSeverity === "info" || rawSeverity === "warning" || rawSeverity === "critical"
      ? rawSeverity
      : "error";
  return {
    id: str(row.id),
    createdAt: toMs(row.created_at),
    source: str(row.source, "client"),
    severity,
    message: str(row.message, "Unknown error"),
    stack: str(row.stack),
    route: str(row.route),
    method: str(row.method),
    statusCode: row.status_code === null || row.status_code === undefined ? null : numberValue(row.status_code),
    digest: str(row.digest),
    resolvedAt: row.resolved_at ? toMs(row.resolved_at) : null,
    metadata: asRow(row.metadata),
  };
}

export function mapLoginEvent(row: Row): LoginEvent {
  return {
    id: numberValue(row.id),
    email: str(row.email),
    success: Boolean(row.success),
    reason: str(row.reason),
    userAgent: str(row.user_agent),
    createdAt: toMs(row.created_at),
  };
}

export function mapBackup(row: Row): BackupRecord {
  return {
    id: str(row.id),
    note: str(row.note),
    sizeBytes: numberValue(row.size_bytes),
    createdAt: toMs(row.created_at),
  };
}

export async function logActivity(
  action: string,
  entityType: string,
  entityId: string | null,
  summary: string,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  const client = getSupabaseBrowserClient();
  if (!client) return;
  try {
    const { data } = await client.auth.getSession();
    const user = data.session?.user;
    if (!user) return;
    const { error } = await client.from("activity_logs").insert({
      admin_id: user.id,
      admin_email: user.email || "",
      action,
      entity_type: entityType,
      entity_id: entityId,
      summary,
      metadata,
    });
    if (error) console.warn("Activity log not written:", error.message);
  } catch (error) {
    console.warn("Activity log not written:", error);
  }
}

function normalizeAnalytics(raw: unknown, days: number): AnalyticsSummary {
  const data = asRow(raw);
  const totals = asRow(data.totals);
  const now = Date.now();
  return {
    rangeDays: numberValue(data.rangeDays, days),
    from: numberValue(data.from, now - days * 86_400_000),
    to: numberValue(data.to, now),
    generatedAt: numberValue(data.generatedAt, now),
    totals: {
      pageviews: numberValue(totals.pageviews),
      visitors: numberValue(totals.visitors),
      sessions: numberValue(totals.sessions),
    },
    series: Array.isArray(data.series)
      ? data.series.map((item) => {
          const point = asRow(item);
          return {
            date: str(point.date),
            pageviews: numberValue(point.pageviews),
            visitors: numberValue(point.visitors),
            sessions: numberValue(point.sessions),
          };
        })
      : [],
    topPages: Array.isArray(data.topPages)
      ? data.topPages.map((item) => {
          const page = asRow(item);
          return {
            path: str(page.path, "/"),
            views: numberValue(page.views),
            visitors: numberValue(page.visitors),
          };
        })
      : [],
    sources: Array.isArray(data.sources)
      ? data.sources.map((item) => {
          const source = asRow(item);
          return {
            source: str(source.source, "Direct"),
            sessions: numberValue(source.sessions),
            share: numberValue(source.share),
          };
        })
      : [],
    countries: Array.isArray(data.countries)
      ? data.countries.map((item) => {
          const country = asRow(item);
          return {
            country: str(country.country, "Unknown"),
            sessions: numberValue(country.sessions),
            share: numberValue(country.share),
          };
        })
      : [],
    devices: Array.isArray(data.devices)
      ? data.devices.map((item) => {
          const device = asRow(item);
          return {
            deviceType: str(device.deviceType, "Unknown"),
            sessions: numberValue(device.sessions),
            share: numberValue(device.share),
          };
        })
      : [],
    browsers: Array.isArray(data.browsers)
      ? data.browsers.map((item) => {
          const browser = asRow(item);
          return {
            browser: str(browser.browser, "Unknown"),
            sessions: numberValue(browser.sessions),
            share: numberValue(browser.share),
          };
        })
      : [],
  };
}

export async function getAnalyticsSummary(days = 7): Promise<AnalyticsSummary> {
  const client = requireClient();
  const { data, error } = await client.rpc("admin_analytics_summary", { p_days: days });
  if (error) throw new Error(error.message);
  return normalizeAnalytics(data, days);
}

export async function getRealtimeSummary(): Promise<RealtimeSummary> {
  const client = requireClient();
  const { data, error } = await client.rpc("admin_realtime");
  if (error) throw new Error(error.message);
  const payload = asRow(data);
  return {
    activeVisitors: numberValue(payload.activeVisitors),
    activeSessions: numberValue(payload.activeSessions),
    generatedAt: numberValue(payload.generatedAt, Date.now()),
    visitors: Array.isArray(payload.visitors)
      ? payload.visitors.map((item) => {
          const visitor = asRow(item);
          return {
            id: str(visitor.id),
            path: str(visitor.path, "/"),
            source: str(visitor.source, "Direct"),
            deviceType: str(visitor.deviceType, "Unknown"),
            browser: str(visitor.browser, "Unknown"),
            country: str(visitor.country, "Unknown"),
            lastSeenAt: numberValue(visitor.lastSeenAt),
            startedAt: numberValue(visitor.startedAt),
            pageviews: numberValue(visitor.pageviews),
          };
        })
      : [],
  };
}

export async function getVitalsSummary(days = 7): Promise<VitalsSummary> {
  const client = requireClient();
  const { data, error } = await client.rpc("admin_vitals_summary", { p_days: days });
  if (error) throw new Error(error.message);
  const payload = asRow(data);
  return {
    rangeDays: numberValue(payload.rangeDays, days),
    generatedAt: numberValue(payload.generatedAt, Date.now()),
    sampleCount: numberValue(payload.sampleCount),
    metrics: Array.isArray(payload.metrics)
      ? payload.metrics.map((item) => {
          const metric = asRow(item);
          return {
            metric: str(metric.metric),
            p75: numberValue(metric.p75),
            samples: numberValue(metric.samples),
            good: numberValue(metric.good),
            needsImprovement: numberValue(metric.needsImprovement),
            poor: numberValue(metric.poor),
          };
        })
      : [],
    recent: Array.isArray(payload.recent)
      ? payload.recent.map((item) => {
          const sample = asRow(item);
          return {
            id: numberValue(sample.id),
            metric: str(sample.metric),
            value: numberValue(sample.value),
            rating: str(sample.rating),
            path: str(sample.path, "/"),
            createdAt: numberValue(sample.createdAt),
          };
        })
      : [],
  };
}

function dayKeyUTC(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export async function getUptimeSummary(days = 7): Promise<UptimeSummary> {
  const client = requireClient();
  const now = Date.now();
  const from = now - days * 86_400_000;
  const { data, error } = await client
    .from("uptime_samples")
    .select("*")
    .gte("checked_at", new Date(from).toISOString())
    .order("checked_at", { ascending: false })
    .limit(5000);
  if (error) throw new Error(error.message);

  const samples = ((data as Row[]) || []).map(mapUptimeSample);
  const seriesMap = new Map<string, { date: string; up: number; degraded: number; down: number; total: number }>();
  const startDay = new Date(from);
  startDay.setUTCHours(0, 0, 0, 0);
  for (let cursor = startDay.getTime(); cursor <= now; cursor += 86_400_000) {
    const date = dayKeyUTC(cursor);
    seriesMap.set(date, { date, up: 0, degraded: 0, down: 0, total: 0 });
  }
  let available = 0;
  let responseTotal = 0;
  for (const sample of samples) {
    const key = dayKeyUTC(sample.checkedAt);
    const point = seriesMap.get(key) ?? { date: key, up: 0, degraded: 0, down: 0, total: 0 };
    point[sample.status] += 1;
    point.total += 1;
    seriesMap.set(key, point);
    if (sample.status !== "down") available += 1;
    responseTotal += sample.responseTimeMs;
  }

  return {
    rangeDays: days,
    sampleCount: samples.length,
    availability: samples.length > 0 ? (available / samples.length) * 100 : null,
    averageResponseMs: samples.length > 0 ? Math.round(responseTotal / samples.length) : null,
    last: samples[0] ?? null,
    samples,
    series: Array.from(seriesMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/**
 * pg_net starts HTTP requests only after the calling transaction commits, so a
 * manual uptime check queues in one RPC, then collects the response in fresh
 * RPC calls until pg_net has written it.
 */
export async function runUptimeCheck(): Promise<{ status?: string; alreadyCollected?: boolean }> {
  const client = requireClient();
  const { data: queued, error } = await client.rpc("queue_uptime_check", {
    p_source: "manual",
  });
  if (error) throw new Error(error.message);
  const requestId = Number(queued);
  if (!Number.isFinite(requestId) || requestId <= 0) {
    throw new Error("The uptime check did not return a request id.");
  }

  await wait(900);
  for (let attempt = 0; attempt < 14; attempt += 1) {
    const { data, error: collectError } = await client.rpc("collect_uptime_check", {
      p_request_id: requestId,
    });
    if (collectError) throw new Error(collectError.message);
    const payload = asRow(data);
    if (payload.ready === true) {
      if (payload.alreadyCollected) return { alreadyCollected: true };
      return { status: typeof payload.status === "string" ? payload.status : undefined };
    }
    await wait(600);
  }
  throw new Error(
    "The uptime check was queued but no response arrived within the wait window. The scheduled collector will record it if a response arrives.",
  );
}

export async function getOverviewData(rangeDays = 30): Promise<OverviewData> {
  const client = requireClient();
  const days = Math.max(1, Math.min(rangeDays, 365));
  const now = Date.now();
  const since24h = new Date(now - 86_400_000).toISOString();

  const pingStart = performance.now();
  const ping = await client.from("site_settings").select("id").eq("id", 1).limit(1);
  if (ping.error) throw new Error(ping.error.message);
  const latencyMs = Math.round(performance.now() - pingStart);

  const [
    analytics,
    realtime,
    projectsRes,
    goalsRes,
    journalRes,
    creativeRes,
    socialRes,
    unreadRes,
    unresolvedRes,
    errors24Res,
    logsRes,
    uptime,
  ] = await Promise.all([
    getAnalyticsSummary(days),
    getRealtimeSummary(),
    client.from("projects").select("id,name,slug,featured,published,updated_at"),
    client.from("goals").select("id,title,published,updated_at"),
    client.from("journal_posts").select("id,title,slug,status,updated_at"),
    client.from("creative_works").select("id,title,visible,updated_at"),
    client.from("social_links").select("id", { count: "exact", head: true }),
    client.from("messages").select("id", { count: "exact", head: true }).eq("read", false),
    client.from("error_events").select("id", { count: "exact", head: true }).is("resolved_at", null),
    client
      .from("error_events")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since24h),
    client.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(6),
    getUptimeSummary(30),
  ]);

  const firstError = [
    projectsRes.error,
    goalsRes.error,
    journalRes.error,
    creativeRes.error,
    socialRes.error,
    unreadRes.error,
    unresolvedRes.error,
    errors24Res.error,
    logsRes.error,
  ].find(Boolean);
  if (firstError) throw new Error(firstError.message);

  const projectRows = (projectsRes.data as Row[]) || [];
  const goalRows = (goalsRes.data as Row[]) || [];
  const journalRows = (journalRes.data as Row[]) || [];
  const creativeRows = (creativeRes.data as Row[]) || [];

  const changes: RecentChange[] = [
    ...projectRows.map((row) => ({
      type: "project" as const,
      id: str(row.id),
      title: str(row.name, "Untitled project"),
      updatedAt: toMs(row.updated_at),
      href: `/admin/projects?edit=${str(row.id)}`,
    })),
    ...goalRows.map((row) => ({
      type: "goal" as const,
      id: str(row.id),
      title: str(row.title, "Untitled goal"),
      updatedAt: toMs(row.updated_at),
      href: `/admin/goals?edit=${str(row.id)}`,
    })),
    ...journalRows.map((row) => ({
      type: "journal" as const,
      id: str(row.id),
      title: str(row.title, "Untitled entry"),
      updatedAt: toMs(row.updated_at),
      href: `/admin/content/journal?edit=${str(row.id)}`,
    })),
    ...creativeRows.map((row) => ({
      type: "creative" as const,
      id: str(row.id),
      title: str(row.title, "Untitled work"),
      updatedAt: toMs(row.updated_at),
      href: `/admin/content/creative?edit=${str(row.id)}`,
    })),
  ]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 6);

  const unresolved = unresolvedRes.count ?? 0;

  return {
    generatedAt: now,
    rangeDays: days,
    analytics,
    realtime,
    counts: {
      projects: projectRows.length,
      publishedProjects: projectRows.filter((row) => Boolean(row.published)).length,
      featuredProjects: projectRows.filter((row) => Boolean(row.featured)).length,
      goals: goalRows.length,
      publishedGoals: goalRows.filter((row) => Boolean(row.published)).length,
      journalPosts: journalRows.length,
      publishedPosts: journalRows.filter((row) => row.status === "published").length,
      drafts: journalRows.filter((row) => row.status !== "published").length,
      creativeWorks: creativeRows.length,
      visibleCreative: creativeRows.filter((row) => Boolean(row.visible)).length,
      socialLinks: socialRes.count ?? 0,
      unreadMessages: unreadRes.count ?? 0,
      unresolvedErrors: unresolved,
    },
    system: {
      website: uptime.last
        ? {
            status: uptime.last.status,
            checkedAt: uptime.last.checkedAt,
            responseTimeMs: uptime.last.responseTimeMs,
          }
        : { status: "unknown", checkedAt: null, responseTimeMs: null },
      database: { connected: true, latencyMs },
      api: { healthy: true, message: "Supabase API responded" },
      errors: { unresolved, last24h: errors24Res.count ?? 0 },
    },
    uptime: {
      availability: uptime.availability,
      sampleCount: uptime.sampleCount,
      averageResponseMs: uptime.averageResponseMs,
    },
    recentActivity: ((logsRes.data as Row[]) || []).map(mapActivity),
    recentChanges: changes,
  };
}

export async function getErrors(options: {
  rangeDays?: number;
  severity?: string;
  status?: string;
  query?: string;
} = {}): Promise<ErrorEvent[]> {
  const client = requireClient();
  let query = client.from("error_events").select("*").order("created_at", { ascending: false }).limit(200);
  if (options.rangeDays) {
    query = query.gte("created_at", new Date(Date.now() - options.rangeDays * 86_400_000).toISOString());
  }
  if (options.severity) query = query.eq("severity", options.severity);
  if (options.status === "open") query = query.is("resolved_at", null);
  if (options.status === "resolved") query = query.not("resolved_at", "is", null);
  if (options.query?.trim()) query = query.ilike("message", `%${options.query.trim().replace(/[%_]/g, "")}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapErrorEvent);
}

export async function setErrorResolved(id: string, resolved: boolean): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from("error_events")
    .update({ resolved_at: resolved ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(
    resolved ? "error.resolve" : "error.reopen",
    "error",
    id,
    resolved ? "Marked an error event as resolved" : "Reopened a resolved error event",
  );
}

export async function deleteErrorEvent(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("error_events").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("error.delete", "error", id, "Deleted an error event");
}

export async function getDatabaseStats(): Promise<DatabaseStats> {
  const client = requireClient();
  const { data, error } = await client.rpc("admin_database_stats");
  if (error) throw new Error(error.message);
  const payload = asRow(data);
  const counts = asRow(payload.counts);
  return {
    generatedAt: numberValue(payload.generatedAt, Date.now()),
    databaseBytes: numberValue(payload.databaseBytes),
    connections: numberValue(payload.connections),
    maxConnections: numberValue(payload.maxConnections),
    serverVersion: str(payload.serverVersion),
    mediaBytes: numberValue(payload.mediaBytes),
    mediaObjects: numberValue(payload.mediaObjects),
    counts: Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, numberValue(value)])),
  };
}

export async function getLogs(options: {
  rangeDays?: number;
  query?: string;
  entityType?: string;
  limit?: number;
} = {}): Promise<ActivityLog[]> {
  const client = requireClient();
  let query = client
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(options.limit ?? 200);
  if (options.rangeDays) {
    query = query.gte("created_at", new Date(Date.now() - options.rangeDays * 86_400_000).toISOString());
  }
  if (options.entityType) query = query.eq("entity_type", options.entityType);
  if (options.query?.trim()) query = query.ilike("summary", `%${options.query.trim().replace(/[%_]/g, "")}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapActivity);
}

export async function getLoginEvents(limit = 60): Promise<LoginEvent[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("login_events")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapLoginEvent);
}

export async function recordLoginEvent(
  email: string,
  success: boolean,
  reason = "",
): Promise<void> {
  const client = getSupabaseBrowserClient();
  if (!client) return;
  try {
    await client.from("login_events").insert({
      email: email.trim().toLowerCase().slice(0, 254),
      success,
      reason: reason.slice(0, 200),
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 300) : "",
    });
  } catch {
    // Login history is best-effort and must never block authentication.
  }
}

export async function getNotifications(limit = 40): Promise<NotificationItem[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapNotification);
}

export async function markNotificationRead(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .is("read_at", null);
  if (error) throw new Error(error.message);
}

export async function markAllNotificationsRead(): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .is("read_at", null);
  if (error) throw new Error(error.message);
}

export async function getBackups(): Promise<BackupRecord[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("content_backups")
    .select("id,note,size_bytes,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapBackup);
}

const BACKUP_TABLES = [
  "site_settings",
  "projects",
  "goals",
  "social_links",
  "journal_posts",
  "creative_works",
] as const;

export async function createBackup(note: string): Promise<BackupRecord> {
  const client = requireClient();
  const data: Record<string, unknown> = {};
  for (const table of BACKUP_TABLES) {
    const { data: rows, error } = await client.from(table).select("*");
    if (error) throw new Error(error.message);
    data[table] = rows || [];
  }
  const payload = {
    format: "personal-universe-content-backup",
    version: 1,
    createdAt: new Date().toISOString(),
    data,
  };
  const serialized = JSON.stringify(payload);
  const sizeBytes = new Blob([serialized]).size;
  const { data: inserted, error } = await client
    .from("content_backups")
    .insert({ note: note.trim().slice(0, 160), payload, size_bytes: sizeBytes })
    .select("id,note,size_bytes,created_at")
    .single();
  if (error) throw new Error(error.message);
  const backup = mapBackup(inserted as Row);
  await logActivity("backup.create", "backup", backup.id, `Created a content backup (${backup.note || "untitled"})`);
  return backup;
}

export async function deleteBackup(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("content_backups").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("backup.delete", "backup", id, "Deleted a content backup");
}

export async function getBackupPayload(
  id: string,
): Promise<{ note: string; createdAt: number; payload: unknown }> {
  const client = requireClient();
  const { data, error } = await client
    .from("content_backups")
    .select("note,payload,created_at")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  const row = asRow(data);
  return { note: str(row.note), createdAt: toMs(row.created_at), payload: row.payload };
}

export async function getSettingsForAdmin(): Promise<SiteSettings> {
  const client = requireClient();
  const { data, error } = await client.from("site_settings").select("data").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return normalizeSettings(asRow(data).data);
}

export async function saveSettingsForAdmin(settings: SiteSettings): Promise<SiteSettings> {
  const client = requireClient();
  const { updatedAt: _ignored, ...clean } = settings;
  const { data, error } = await client
    .from("site_settings")
    .update({ data: clean, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("data")
    .single();
  if (error) throw new Error(error.message);
  await logActivity("settings.update", "settings", "1", "Updated personal information or website settings");
  return normalizeSettings(asRow(data).data);
}

export async function requestSiteRebuild(): Promise<{ ok: boolean; message: string }> {
  const client = requireClient();
  try {
    const { data, error } = await client.functions.invoke("trigger-rebuild", { body: {} });
    if (error) {
      let detail = error.message || "Unknown Edge Function error.";
      const context = (error as { context?: unknown }).context;
      if (context instanceof Response) {
        try {
          const responseText = await context.clone().text();
          if (responseText) {
            try {
              const responseBody = JSON.parse(responseText) as { message?: unknown };
              detail = typeof responseBody.message === "string" ? responseBody.message : responseText;
            } catch {
              detail = responseText;
            }
          }
          detail = `HTTP ${context.status}: ${detail}`;
        } catch {
          // Keep the original Supabase Functions error when the response body is unavailable.
        }
      }
      return {
        ok: false,
        message: `Rebuild request failed: ${detail}`,
      };
    }
    const payload = asRow(data);
    return {
      ok: Boolean(payload.ok ?? true),
      message: str(payload.message, "Site rebuild requested. GitHub Actions will publish it shortly."),
    };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
