"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { StatCard } from "@/components/admin/StatCard";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ConfirmDialog } from "@/components/admin/Modal";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { useToast } from "@/components/admin/ToastProvider";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import {
  getLoginEvents,
  getLogs,
  logActivity,
  requireClient,
} from "@/lib/admin";
import type { ActivityLog, LoginEvent } from "@/lib/types";
import { formatDateTime, formatRelativeTime } from "@/lib/utils";

export function SecurityClient() {
  const router = useRouter();
  const { user, session, signOut } = useAdminAuth();
  const [logins, setLogins] = useState<LoginEvent[]>([]);
  const [securityLogs, setSecurityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changing, setChanging] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [signOutAllOpen, setSignOutAllOpen] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async (background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setLoadError("");
    try {
      const [loginRows, logs] = await Promise.all([
        getLoginEvents(100),
        getLogs({ limit: 200 }),
      ]);
      setLogins(loginRows);
      setSecurityLogs(
        logs.filter((entry) => entry.action.startsWith("auth.") || entry.action.startsWith("security.")),
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Security data could not be loaded.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const stats = useMemo(() => {
    const cutoff = Date.now() - 30 * 86_400_000;
    const recent = logins.filter((event) => event.createdAt >= cutoff);
    return {
      failed30d: recent.filter((event) => !event.success).length,
      success30d: recent.filter((event) => event.success).length,
      lastSuccess: logins.find((event) => event.success) ?? null,
    };
  }, [logins]);

  const sessionExpiry = session?.expires_at ? session.expires_at * 1000 : null;
  const lastSignIn = user?.last_sign_in_at ? Date.parse(user.last_sign_in_at) : null;
  const sessionIssuedAt = useMemo(() => {
    try {
      const tokenPart = session?.access_token?.split(".")[1];
      if (!tokenPart) return null;
      const normalized = tokenPart.replace(/-/g, "+").replace(/_/g, "/");
      const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
      const payload = JSON.parse(atob(padded)) as { iat?: number };
      return typeof payload.iat === "number" ? payload.iat * 1000 : null;
    } catch {
      return null;
    }
  }, [session?.access_token]);

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    if (password.length < 10) {
      setPasswordError("Use at least 10 characters for the new password.");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("The two passwords do not match.");
      return;
    }
    setChanging(true);
    try {
      const client = requireClient();
      const { error } = await client.auth.updateUser({ password });
      if (error) throw new Error(error.message);
      await logActivity("security.password_change", "security", user?.id ?? null, "Changed the Control Center password");
      setPassword("");
      setConfirmPassword("");
      toast("Password updated. Use the new password on your next sign-in.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "The password could not be updated.";
      setPasswordError(message);
      toast(message, "error");
    } finally {
      setChanging(false);
    }
  }

  async function signOutEverywhere() {
    setSigningOutAll(true);
    try {
      await logActivity("security.sign_out_all", "security", user?.id ?? null, "Signed out of all sessions");
      const client = requireClient();
      const { error } = await client.auth.signOut({ scope: "global" });
      if (error) throw new Error(error.message);
      await signOut();
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not sign out of all sessions.", "error");
      setSigningOutAll(false);
      setSignOutAllOpen(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Protection"
        title="Security overview"
        description="Authentication is enforced by Supabase Auth, and every table is protected by row-level security. This page shows sessions, sign-in history and security events visible to the owner."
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

      {loading ? (
        <Panel><LoadingState label="Loading security data" /></Panel>
      ) : loadError ? (
        <Panel><ErrorState message={loadError} onRetry={() => void load(false)} /></Panel>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Signed-in account"
              value={
                <span className="block truncate text-[1.05rem] font-medium tracking-[-0.01em]">
                  {user?.email || "—"}
                </span>
              }
              hint="Owner account via Supabase Auth"
              icon={User}
              tone="ion"
            />
            <StatCard
              label="Last sign-in"
              value={
                <span className="text-[1.05rem] font-medium tracking-[-0.01em]">
                  {lastSignIn ? formatRelativeTime(lastSignIn) : "—"}
                </span>
              }
              hint={lastSignIn ? formatDateTime(lastSignIn) : "Reported by Supabase Auth"}
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              label="Failed attempts"
              value={String(stats.failed30d)}
              hint="Observed by the admin login form · last 30 days"
              icon={AlertTriangle}
              tone={stats.failed30d > 0 ? "warning" : "default"}
            />
            <StatCard
              label="Session expires"
              value={
                sessionExpiry ? (
                  <span className="text-[1.05rem] font-medium tracking-[-0.01em]">
                    {formatDateTime(sessionExpiry)}
                  </span>
                ) : (
                  "—"
                )
              }
              hint="Access tokens refresh automatically while signed in"
              icon={KeyRound}
              tone="ember"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel as="section" className="p-5">
              <PanelHeader
                className="!px-0 !pt-0"
                title="Change password"
                description="Passwords are sent directly to Supabase Auth over HTTPS and are never stored in this application."
                action={<KeyRound className="h-4 w-4 text-dim" />}
              />
              <form onSubmit={changePassword} className="space-y-4">
                {passwordError && (
                  <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-[0.76rem] text-danger">
                    {passwordError}
                  </div>
                )}
                <div>
                  <label htmlFor="security-new-password" className="admin-label">New password</label>
                  <input
                    id="security-new-password"
                    type="password"
                    autoComplete="new-password"
                    className="admin-input"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 10 characters"
                    disabled={changing}
                  />
                </div>
                <div>
                  <label htmlFor="security-confirm-password" className="admin-label">Confirm new password</label>
                  <input
                    id="security-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    className="admin-input"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat the new password"
                    disabled={changing}
                  />
                </div>
                <button type="submit" className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]" disabled={changing || !password}>
                  {changing ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  Update password
                </button>
              </form>

              <div className="mt-6 border-t border-white/[0.07] pt-5">
                <p className="text-[0.8rem] font-medium text-paper/90">Sign out everywhere</p>
                <p className="mt-1.5 text-[0.72rem] leading-relaxed text-dim">
                  Revoke refresh tokens on every device, including this one. You will need to sign in again.
                </p>
                <button
                  type="button"
                  onClick={() => setSignOutAllOpen(true)}
                  className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-danger/25 bg-danger/[0.07] px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-danger transition hover:bg-danger/15"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out everywhere
                </button>
              </div>
            </Panel>

            <Panel as="section" className="p-5">
              <PanelHeader
                className="!px-0 !pt-0"
                title="Current session"
                description="Details of the browser session you are using now."
              />
              <dl className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                  <dt className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-dim">Account</dt>
                  <dd className="break-all text-[0.78rem] text-paper/80">{user?.email || "—"}</dd>
                </div>
                <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                  <dt className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-dim">Auth provider</dt>
                  <dd className="text-[0.78rem] text-paper/80">
                    {user?.app_metadata?.provider ? String(user.app_metadata.provider) : "Email & password"}
                  </dd>
                </div>
                <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                  <dt className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-dim">Session started</dt>
                  <dd className="text-[0.78rem] text-paper/80">
                    {sessionIssuedAt ? formatDateTime(sessionIssuedAt) : "—"}
                  </dd>
                </div>
                <div className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                  <dt className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-dim">Access expires</dt>
                  <dd className="text-[0.78rem] text-paper/80">
                    {sessionExpiry ? formatDateTime(sessionExpiry) : "—"}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-[0.7rem] leading-relaxed text-dim">
                Supabase Auth stores no plaintext passwords, enforces rate limits on sign-in attempts,
                and keeps the authoritative auth logs. The event tables below are the application-level
                view written by this Control Center.
              </p>
            </Panel>
          </div>

          <Panel as="section">
            <PanelHeader
              title="Sign-in history"
              description="Recorded by the Control Center login form. Failed attempts are also rate-limited and logged by Supabase Auth itself."
              action={
                <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-dim">
                  {stats.success30d} successful · {stats.failed30d} failed in 30d
                </span>
              }
            />
            {logins.length === 0 ? (
              <EmptyState
                title="No sign-in events recorded yet"
                description="Future successful and failed sign-in attempts from the admin login form will appear here."
                icon={<ShieldCheck className="h-5 w-5" />}
              />
            ) : (
              <div className="overflow-x-auto border-t border-white/[0.07]">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] font-mono text-[0.54rem] uppercase tracking-[0.14em] text-dim">
                      <th className="px-5 py-3 font-medium">When</th>
                      <th className="px-4 py-3 font-medium">Account</th>
                      <th className="px-4 py-3 font-medium">Result</th>
                      <th className="px-4 py-3 font-medium">Detail</th>
                      <th className="px-5 py-3 font-medium">Browser</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {logins.slice(0, 40).map((event) => (
                      <tr key={event.id} className="transition hover:bg-white/[0.02]">
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[0.62rem] text-muted">
                          {formatDateTime(event.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-[0.74rem] text-paper/80">{event.email}</td>
                        <td className="px-4 py-3">
                          <StatusBadge tone={event.success ? "success" : "danger"} dot>
                            {event.success ? "Success" : "Failed"}
                          </StatusBadge>
                        </td>
                        <td className="max-w-[16rem] truncate px-4 py-3 text-[0.7rem] text-dim">
                          {event.reason || "—"}
                        </td>
                        <td className="max-w-[18rem] truncate px-5 py-3 font-mono text-[0.6rem] text-dim">
                          {event.userAgent || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel as="section">
            <PanelHeader
              title="Security events"
              description="Sign-ins, sign-outs, password changes and session revocations recorded in the activity log."
            />
            {securityLogs.length === 0 ? (
              <EmptyState
                title="No security events recorded yet"
                description="Security-related administrator actions will be listed here."
                icon={<ShieldCheck className="h-5 w-5" />}
              />
            ) : (
              <ul className="divide-y divide-white/[0.06] border-t border-white/[0.07]">
                {securityLogs.slice(0, 20).map((entry) => (
                  <li key={entry.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[0.78rem] text-paper/85">{entry.summary}</p>
                      <p className="mt-0.5 font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                        {entry.adminEmail || "System"} · {entry.action}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-dim">
                      {formatRelativeTime(entry.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}

      <ConfirmDialog
        open={signOutAllOpen}
        onClose={() => setSignOutAllOpen(false)}
        onConfirm={signOutEverywhere}
        title="Sign out of every session?"
        description="All refresh tokens for this account will be revoked, including the one in this browser. You will be returned to the sign-in page."
        confirmLabel="Sign out everywhere"
        busy={signingOutAll}
      />
    </div>
  );
}
