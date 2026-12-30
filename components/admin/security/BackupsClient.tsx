"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, HardDrive, LoaderCircle, Plus, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { ConfirmDialog } from "@/components/admin/Modal";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createBackup,
  deleteBackup,
  getBackupPayload,
  getBackups,
} from "@/lib/admin";
import type { BackupRecord } from "@/lib/types";
import { formatBytes, formatDateTime, formatRelativeTime } from "@/lib/utils";

export function BackupsClient() {
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [pendingDelete, setPendingDelete] = useState<BackupRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setBackups(await getBackups());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Backups could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create() {
    setCreating(true);
    try {
      const backup = await createBackup(note.trim() || "Manual content backup");
      setNote("");
      toast("Content backup created.");
      setBackups((current) => [backup, ...current]);
    } catch (error) {
      toast(error instanceof Error ? error.message : "The backup could not be created.", "error");
    } finally {
      setCreating(false);
    }
  }

  async function download(backup: BackupRecord) {
    setBusyId(backup.id);
    try {
      const data = await getBackupPayload(backup.id);
      const blob = new Blob([JSON.stringify(data.payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const date = new Date(data.createdAt || backup.createdAt);
      const stamp = date.toISOString().replace(/[:T]/g, "-").slice(0, 16);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `personal-universe-backup-${stamp}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast(error instanceof Error ? error.message : "The backup could not be downloaded.", "error");
    } finally {
      setBusyId("");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteBackup(pendingDelete.id);
      setBackups((current) => current.filter((item) => item.id !== pendingDelete.id));
      toast("Backup deleted.");
      setPendingDelete(null);
    } catch (error) {
      toast(error instanceof Error ? error.message : "The backup could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const totalBytes = backups.reduce((sum, backup) => sum + backup.sizeBytes, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Security / Backups"
        title="Content backups"
        description="Create and download JSON snapshots of the editable content stored in Supabase: settings, projects, goals, social links, journal entries and creative works."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        }
      />

      <Panel className="mb-5 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="backup-note" className="admin-label">Backup note (optional)</label>
            <input
              id="backup-note"
              className="admin-input"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="e.g. Before redesigning project descriptions"
              maxLength={160}
              disabled={creating}
            />
            <p className="mt-2 text-[0.68rem] leading-relaxed text-dim">
              A snapshot is stored in the private content_backups table and can be downloaded as JSON at any time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void create()}
            disabled={creating}
            className="btn btn-ember shrink-0 !min-h-9 !px-4 !text-[0.62rem]"
          >
            {creating ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            {creating ? "Creating snapshot…" : "Create content backup"}
          </button>
        </div>
      </Panel>

      <div className="mb-5 grid gap-3.5 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim">Snapshots</p>
          <p className="mt-2 text-[1.7rem] font-semibold leading-none tracking-[-0.03em] text-paper">
            {backups.length}
          </p>
        </Panel>
        <Panel className="p-4">
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim">Stored size</p>
          <p className="mt-2 text-[1.7rem] font-semibold leading-none tracking-[-0.03em] text-paper">
            {formatBytes(totalBytes)}
          </p>
        </Panel>
        <Panel className="p-4">
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-dim">Latest backup</p>
          <p className="mt-2 text-[1.1rem] font-medium leading-none tracking-[-0.02em] text-paper">
            {backups[0] ? formatRelativeTime(backups[0].createdAt) : "—"}
          </p>
        </Panel>
      </div>

      <Panel as="section">
        <PanelHeader
          title="Saved snapshots"
          description="Download a copy to keep off-site. Deleting a snapshot here does not affect live content."
          action={<HardDrive className="h-4 w-4 text-dim" />}
        />
        {loading ? (
          <LoadingState label="Loading backups" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load()} />
        ) : backups.length === 0 ? (
          <EmptyState
            title="No content backups yet"
            description="Create a snapshot before major content changes. Full database backups and point-in-time recovery are managed separately by Supabase."
            icon={<HardDrive className="h-5 w-5" />}
          />
        ) : (
          <ul className="divide-y divide-white/[0.06] border-t border-white/[0.07]">
            {backups.map((backup) => (
              <li key={backup.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.015] sm:flex-row sm:items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-muted">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.84rem] font-medium text-paper/90">{backup.note || "Content backup"}</p>
                  <p className="mt-1 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-dim">
                    {formatDateTime(backup.createdAt)} · {formatRelativeTime(backup.createdAt)} · {formatBytes(backup.sizeBytes)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void download(backup)}
                    disabled={busyId === backup.id}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted transition hover:border-ion/40 hover:text-ion disabled:opacity-50"
                  >
                    {busyId === backup.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                    Download JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(backup)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                    aria-label={`Delete backup ${backup.note || "snapshot"}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <p className="mt-5 px-1 text-[0.7rem] leading-relaxed text-dim">
        <span className="text-paper/75">Scope:</span> these are application-level content
        snapshots. They do not include contact messages, analytics tables, media binaries or
        authentication records. Supabase handles full database backups and point-in-time
        recovery according to your project plan.
      </p>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete this content backup?"
        description="The saved snapshot will be permanently removed. Live content is not affected."
        confirmLabel="Delete snapshot"
        busy={deleting}
      />
    </div>
  );
}
