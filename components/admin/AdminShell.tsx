"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCheck,
  ChevronRight,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  Gauge,
  HardDrive,
  HeartPulse,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Target,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ToastProvider } from "@/components/admin/ToastProvider";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import {
  getNotifications,
  logActivity,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/admin";
import type { NotificationItem } from "@/lib/types";
import { cn, formatRelativeTime, initialsFor } from "@/lib/utils";

interface NavChild {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  children?: NavChild[];
}

const NAV: NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
    children: [
      { label: "Traffic", href: "/admin/analytics", icon: BarChart3 },
      { label: "Realtime", href: "/admin/analytics/realtime", icon: Activity },
    ],
  },
  {
    label: "Monitoring",
    href: "/admin/monitoring/performance",
    icon: Activity,
    children: [
      { label: "Performance", href: "/admin/monitoring/performance", icon: Gauge },
      { label: "Uptime", href: "/admin/monitoring/uptime", icon: HeartPulse },
      { label: "Errors", href: "/admin/monitoring/errors", icon: AlertTriangle },
      { label: "Database", href: "/admin/monitoring/database", icon: Database },
    ],
  },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Goals", href: "/admin/goals", icon: Target },
  {
    label: "Content",
    href: "/admin/content/journal",
    icon: FileText,
    children: [
      { label: "Journal", href: "/admin/content/journal", icon: FileText },
      { label: "Creative", href: "/admin/content/creative", icon: ImageIcon },
      { label: "Social links", href: "/admin/content/social", icon: Link2 },
      { label: "Messages", href: "/admin/content/messages", icon: Inbox },
      { label: "Personal info", href: "/admin/content/profile", icon: User },
    ],
  },
  {
    label: "Security",
    href: "/admin/security",
    icon: ShieldCheck,
    children: [
      { label: "Overview", href: "/admin/security", icon: ShieldCheck },
      { label: "Activity log", href: "/admin/security/activity", icon: ScrollText },
      { label: "Backups", href: "/admin/security/backups", icon: HardDrive },
    ],
  },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const GROUP_BASE: Record<string, string> = {
  Analytics: "/admin/analytics",
  Monitoring: "/admin/monitoring",
  Content: "/admin/content",
  Security: "/admin/security",
};

const PAGE_TITLES: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/analytics": "Traffic analytics",
  "/admin/analytics/realtime": "Realtime visitors",
  "/admin/monitoring/performance": "Performance",
  "/admin/monitoring/uptime": "Uptime",
  "/admin/monitoring/errors": "Error tracking",
  "/admin/monitoring/database": "Database",
  "/admin/projects": "Projects",
  "/admin/goals": "Goals",
  "/admin/content/journal": "Journal",
  "/admin/content/creative": "Creative",
  "/admin/content/social": "Social links",
  "/admin/content/messages": "Messages",
  "/admin/content/profile": "Personal information",
  "/admin/security": "Security",
  "/admin/security/activity": "Activity log",
  "/admin/security/backups": "Backups",
  "/admin/settings": "Settings",
};

function normalizePath(pathname: string | null): string {
  return (pathname || "/admin/dashboard").replace(/\/+$/, "") || "/";
}

function isItemActive(item: NavItem, path: string): boolean {
  const base = GROUP_BASE[item.label];
  if (base) return path === base || path.startsWith(`${base}/`);
  return path === item.href || path.startsWith(`${item.href}/`);
}

function isChildActive(href: string, path: string): boolean {
  if (href === "/admin/analytics") return path === href;
  if (href === "/admin/security") return path === href;
  if (href === "/admin/monitoring/performance") return path === href;
  if (href === "/admin/content/journal") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

function notificationIcon(type: string) {
  if (type === "message") return Inbox;
  if (type === "error") return AlertTriangle;
  if (type === "security") return ShieldAlert;
  return Bell;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAdminAuth();
  const path = normalizePath(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsError, setNotificationsError] = useState("");
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const mounted = useRef(true);

  const unread = notifications.filter((item) => !item.readAt).length;

  const loadNotifications = useCallback(async () => {
    try {
      setNotificationsError("");
      const items = await getNotifications(30);
      if (!mounted.current) return;
      setNotifications(items);
    } catch (error) {
      if (!mounted.current) return;
      setNotificationsError(error instanceof Error ? error.message : "Notifications are unavailable.");
    } finally {
      if (mounted.current) setNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void loadNotifications();
    const timer = window.setInterval(() => void loadNotifications(), 45_000);
    return () => {
      mounted.current = false;
      window.clearInterval(timer);
    };
  }, [loadNotifications]);

  useEffect(() => {
    setMobileOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const displayName =
    (typeof user?.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
    (typeof user?.user_metadata?.name === "string" && user.user_metadata.name) ||
    user?.email ||
    "Owner";

  const activeItem = useMemo(() => NAV.find((item) => isItemActive(item, path)), [path]);
  const activeChild = useMemo(() => {
    if (!activeItem?.children) return undefined;
    return activeItem.children.find((child) => isChildActive(child.href, path));
  }, [activeItem, path]);

  const pageTitle = PAGE_TITLES[path] || activeChild?.label || activeItem?.label || "Control Center";
  const breadcrumb = [
    "Control Center",
    activeItem?.label,
    activeChild && activeItem && activeChild.label !== activeItem.label ? activeChild.label : null,
  ]
    .filter(Boolean)
    .join(" / ");

  async function handleNotificationClick(item: NotificationItem) {
    if (!item.readAt) {
      setNotifications((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, readAt: Date.now() } : entry,
        ),
      );
      try {
        await markNotificationRead(item.id);
      } catch {
        // The optimistic state remains usable; the next refresh reconciles it.
      }
    }
    setNotificationsOpen(false);
    if (item.link) router.push(item.link);
  }

  async function handleMarkAllRead() {
    const now = Date.now();
    const previous = notifications;
    setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? now })));
    try {
      await markAllNotificationsRead();
    } catch {
      setNotifications(previous);
      setNotificationsError("Could not mark notifications as read.");
    }
  }

  async function handleSignOut() {
    await logActivity("auth.logout", "admin", user?.id ?? null, "Signed out of the Control Center");
    await signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-[#07090c]">
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <BrandMark className="h-7 w-7" />
          <span>
            <span className="block text-[0.9rem] font-semibold tracking-[-0.01em] text-paper">
              Control Center
            </span>
            <span className="block font-mono text-[0.52rem] uppercase tracking-[0.2em] text-dim">
              Personal Universe
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-white/[0.06] hover:text-paper lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Control Center" className="no-scrollbar flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-3 font-mono text-[0.52rem] uppercase tracking-[0.2em] text-dim">
          Workspace
        </p>
        <ul className="space-y-1">
          {NAV.map((item) => {
            const active = isItemActive(item, path);
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  aria-current={path === item.href ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.82rem] font-medium transition",
                    active
                      ? "bg-white/[0.065] text-paper"
                      : "text-muted hover:bg-white/[0.035] hover:text-paper",
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-ember" />
                  )}
                  <Icon
                    className={cn(
                      "h-[1.05rem] w-[1.05rem] shrink-0 transition",
                      active ? "text-ember" : "text-dim group-hover:text-paper/80",
                    )}
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.children && (
                    <ChevronRight
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200",
                        active ? "rotate-90 text-muted" : "text-dim",
                      )}
                    />
                  )}
                </Link>

                {item.children && active && (
                  <ul className="mb-2 ml-[1.15rem] mt-1 space-y-0.5 border-l border-white/10 pl-4">
                    {item.children.map((child) => {
                      const childActive = isChildActive(child.href, path);
                      const ChildIcon = child.icon;
                      return (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            aria-current={childActive ? "page" : undefined}
                            className={cn(
                              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.76rem] transition",
                              childActive
                                ? "bg-white/[0.045] text-paper"
                                : "text-dim hover:bg-white/[0.03] hover:text-paper/85",
                            )}
                          >
                            <ChildIcon
                              className={cn(
                                "h-3.5 w-3.5 shrink-0",
                                childActive ? "text-ember" : "text-dim",
                              )}
                            />
                            {child.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] p-4">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span className="text-[0.72rem] font-medium text-paper/85">Supabase connected</span>
          </div>
          <p className="mt-1.5 text-[0.68rem] leading-relaxed text-dim">
            Private database and auth via row-level security.
          </p>
          <Link
            href="/"
            target="_blank"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-muted transition hover:text-ember"
          >
            View public site
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#050607] text-paper">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-white/[0.07] lg:block">
          {sidebar}
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation overlay"
            />
            <aside className="absolute inset-y-0 left-0 w-[286px] max-w-[86vw] border-r border-white/10 shadow-2xl">
              {sidebar}
            </aside>
          </div>
        )}

        <div className="lg:pl-[264px]">
          <header className="sticky top-0 z-50 flex h-[72px] items-center justify-between gap-4 border-b border-white/[0.07] bg-[#050607]/88 px-4 backdrop-blur-xl md:px-6 xl:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-paper transition hover:border-white/25 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="hidden truncate font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim sm:block">
                  {breadcrumb}
                </p>
                <h1 className="truncate text-[0.98rem] font-semibold tracking-[-0.01em] text-paper">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen((value) => !value);
                    setProfileOpen(false);
                    if (!notificationsOpen) void loadNotifications();
                  }}
                  aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
                  aria-expanded={notificationsOpen}
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-muted transition hover:border-white/20 hover:text-paper"
                >
                  <Bell className="h-4 w-4" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex min-w-[1.05rem] items-center justify-center rounded-full bg-ember px-1 font-mono text-[0.55rem] font-bold leading-[1.05rem] text-ink">
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <>
                    <button
                      type="button"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Close notifications"
                      tabIndex={-1}
                    />
                    <div className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/10 bg-[#0a0d11] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
                      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                        <div>
                          <p className="text-[0.82rem] font-semibold text-paper">Notifications</p>
                          <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-dim">
                            {unread > 0 ? `${unread} unread` : "All caught up"}
                          </p>
                        </div>
                        {unread > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleMarkAllRead()}
                            className="inline-flex items-center gap-1.5 text-[0.66rem] text-muted transition hover:text-paper"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-[24rem] overflow-y-auto">
                        {notificationsLoading ? (
                          <div className="px-4 py-8 text-center text-xs text-dim">Loading notifications…</div>
                        ) : notificationsError ? (
                          <div className="px-4 py-8 text-center text-xs text-danger">{notificationsError}</div>
                        ) : notifications.length === 0 ? (
                          <div className="px-6 py-10 text-center">
                            <Bell className="mx-auto h-5 w-5 text-dim" />
                            <p className="mt-3 text-sm text-paper/80">Nothing to report</p>
                            <p className="mt-1 text-xs text-dim">
                              New messages, errors and uptime changes appear here.
                            </p>
                          </div>
                        ) : (
                          <ul className="divide-y divide-white/[0.06]">
                            {notifications.map((item) => {
                              const Icon = notificationIcon(item.type);
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onClick={() => void handleNotificationClick(item)}
                                    className={cn(
                                      "flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-white/[0.03]",
                                      !item.readAt && "bg-ember/[0.035]",
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                                        item.severity === "error" || item.severity === "critical"
                                          ? "border-danger/25 bg-danger/10 text-danger"
                                          : item.type === "message"
                                            ? "border-ion/20 bg-ion/10 text-ion"
                                            : "border-white/10 bg-white/[0.03] text-muted",
                                      )}
                                    >
                                      <Icon className="h-3.5 w-3.5" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="flex items-start justify-between gap-2">
                                        <span className="text-[0.78rem] font-medium leading-snug text-paper/90">
                                          {item.title}
                                        </span>
                                        {!item.readAt && (
                                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                                        )}
                                      </span>
                                      {item.body && (
                                        <span className="mt-1 block line-clamp-2 text-[0.7rem] leading-relaxed text-dim">
                                          {item.body}
                                        </span>
                                      )}
                                      <span className="mt-1.5 block font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
                                        {formatRelativeTime(item.createdAt)}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((value) => !value);
                    setNotificationsOpen(false);
                  }}
                  aria-label="Admin profile menu"
                  aria-expanded={profileOpen}
                  className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.025] p-1 pr-1.5 transition hover:border-white/20 sm:pr-3"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-ember to-[#a0341c] font-mono text-[0.6rem] font-bold text-ink">
                    {initialsFor(displayName)}
                  </span>
                  <span className="hidden max-w-[9rem] truncate text-[0.72rem] text-paper/80 sm:block">
                    {displayName}
                  </span>
                </button>

                {profileOpen && (
                  <>
                    <button
                      type="button"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setProfileOpen(false)}
                      aria-label="Close profile menu"
                      tabIndex={-1}
                    />
                    <div className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#0a0d11] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
                      <div className="border-b border-white/[0.07] px-4 py-3.5">
                        <p className="truncate text-[0.82rem] font-medium text-paper">{displayName}</p>
                        <p className="mt-0.5 truncate text-[0.68rem] text-dim">{user?.email}</p>
                      </div>
                      <div className="p-1.5">
                        <Link
                          href="/admin/security"
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-paper/75 transition hover:bg-white/[0.05] hover:text-paper"
                        >
                          <ShieldCheck className="h-4 w-4 text-dim" />
                          Security &amp; password
                        </Link>
                        <Link
                          href="/admin/settings"
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-paper/75 transition hover:bg-white/[0.05] hover:text-paper"
                        >
                          <Settings className="h-4 w-4 text-dim" />
                          Website settings
                        </Link>
                        <Link
                          href="/"
                          target="_blank"
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.78rem] text-paper/75 transition hover:bg-white/[0.05] hover:text-paper"
                        >
                          <ExternalLink className="h-4 w-4 text-dim" />
                          View public site
                        </Link>
                      </div>
                      <div className="border-t border-white/[0.07] p-1.5">
                        <button
                          type="button"
                          onClick={() => void handleSignOut()}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[0.78rem] text-danger/85 transition hover:bg-danger/10 hover:text-danger"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1600px] p-4 md:p-6 xl:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
