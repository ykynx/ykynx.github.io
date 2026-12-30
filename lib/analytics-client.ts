import { getSupabaseBrowserClient } from "./supabase";

const VISITOR_KEY = "pu_visitor_id";
const SESSION_KEY = "pu_session";
const SESSION_WINDOW_MS = 30 * 60 * 1000;

interface SessionState {
  id: string;
  startedAt: number;
  source: string;
  referrer: string;
}

function safeStorage(kind: "local" | "session"): Storage | null {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function randomId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
  } catch {
    // fall through
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function getVisitorId(): string {
  const storage = safeStorage("local");
  if (!storage) return randomId();
  const existing = storage.getItem(VISITOR_KEY);
  if (existing && existing.length >= 8) return existing;
  const created = randomId();
  storage.setItem(VISITOR_KEY, created);
  return created;
}

export function detectClient(): { deviceType: string; browser: string; os: string } {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isMobile = /Mobi|Android|iPhone|iPod|Windows Phone/i.test(ua);
  const deviceType = isTablet ? "Tablet" : isMobile ? "Mobile" : "Desktop";

  let browser = "Other";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  let os = "Other";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Linux/i.test(ua)) os = "Linux";

  return { deviceType, browser, os };
}

export function classifySource(referrer: string): string {
  if (!referrer) return "Direct";
  try {
    const url = new URL(referrer);
    if (url.hostname === window.location.hostname) return "Direct";
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (/google\.|bing\.|duckduckgo\.|yahoo\.|ecosia\.|brave\./.test(host)) return "Search";
    if (host.includes("github")) return "GitHub";
    if (host.includes("youtube") || host.includes("youtu.be")) return "YouTube";
    if (host.includes("twitch")) return "Twitch";
    if (host.includes("x.com") || host.includes("twitter")) return "X";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("reddit")) return "Reddit";
    if (host.includes("facebook")) return "Facebook";
    return host;
  } catch {
    return "Direct";
  }
}

function getSession(referrer: string): SessionState | null {
  const storage = safeStorage("session");
  if (!storage) return null;
  const now = Date.now();
  try {
    const raw = storage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionState;
      if (
        parsed &&
        typeof parsed.id === "string" &&
        now - parsed.startedAt < SESSION_WINDOW_MS
      ) {
        const updated = { ...parsed, startedAt: now };
        storage.setItem(SESSION_KEY, JSON.stringify(updated));
        return updated;
      }
    }
  } catch {
    // create a new session below
  }
  const created: SessionState = {
    id: randomId(),
    startedAt: now,
    source: classifySource(referrer),
    referrer: referrer.slice(0, 500),
  };
  storage.setItem(SESSION_KEY, JSON.stringify(created));
  return created;
}

export function collectPageview(path: string): void {
  const client = getSupabaseBrowserClient();
  if (!client || typeof window === "undefined") return;
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) return;
  if (navigator.webdriver) return;

  const cleanPath = path.split("?")[0].split("#")[0].slice(0, 300) || "/";
  const session = getSession(document.referrer || "");
  if (!session) return;
  const visitorId = getVisitorId();
  const { deviceType, browser, os } = detectClient();
  let timezone = "";
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    timezone = "";
  }

  void client
    .rpc("collect_pageview", {
      p_session_id: session.id,
      p_visitor_id: visitorId,
      p_path: cleanPath,
      p_referrer: session.referrer,
      p_source: session.source,
      p_device: deviceType,
      p_browser: browser,
      p_os: os,
      p_timezone: timezone,
    })
    .then(({ error }) => {
      if (error) console.debug("Analytics collection skipped:", error.message);
    });
}

export function reportVital(metric: string, value: number, rating: string, path: string): void {
  const client = getSupabaseBrowserClient();
  if (!client || typeof window === "undefined" || navigator.webdriver) return;
  if (!["FCP", "LCP", "INP", "CLS", "TTFB"].includes(metric)) return;
  let sessionId = "";
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) sessionId = (JSON.parse(raw) as SessionState).id || "";
  } catch {
    sessionId = "";
  }
  void client
    .from("web_vitals")
    .insert({
      metric,
      value: Number.isFinite(value) ? value : 0,
      rating: rating || "",
      path: path.slice(0, 300) || "/",
      session_id: sessionId.slice(0, 80),
    })
    .then(({ error }) => {
      if (error) console.debug("Web vital not recorded:", error.message);
    });
}

export function reportClientError(input: {
  message: string;
  stack?: string;
  digest?: string;
  route?: string;
  severity?: "warning" | "error" | "critical";
  metadata?: Record<string, unknown>;
}): void {
  const client = getSupabaseBrowserClient();
  if (!client || typeof window === "undefined") return;
  try {
    const key = `pu_err_${input.message.slice(0, 80)}`;
    const last = sessionStorage.getItem(key);
    const now = Date.now();
    if (last && now - Number(last) < 60_000) return;
    sessionStorage.setItem(key, String(now));
  } catch {
    // ignore throttling storage failure
  }

  const message = input.message.trim().slice(0, 4000);
  if (!message) return;
  void client
    .from("error_events")
    .insert({
      source: "client",
      severity: input.severity || "error",
      message,
      stack: (input.stack || "").slice(0, 8000),
      route: (input.route || window.location.pathname).slice(0, 300),
      digest: (input.digest || "").slice(0, 160),
      metadata: input.metadata || {},
    })
    .then(({ error }) => {
      if (error) console.debug("Client error not recorded:", error.message);
    });
}
