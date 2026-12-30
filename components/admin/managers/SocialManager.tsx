"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/admin/Panel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { Toggle } from "@/components/admin/Toggle";
import { useToast } from "@/components/admin/ToastProvider";
import { SocialIcon } from "@/components/SocialIcon";
import { PLATFORM_OPTIONS } from "@/lib/defaults";
import {
  createSocial,
  deleteSocial,
  listSocialsAdmin,
  updateSocial,
  type SocialInput,
} from "@/lib/admin-content";
import type { SocialLink } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";

interface FormState {
  platform: string;
  label: string;
  url: string;
  visible: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FormState = {
  platform: "custom",
  label: "",
  url: "",
  visible: true,
  sortOrder: "0",
};

export function SocialManager() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SocialLink | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<SocialLink | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setLinks(await listSocialsAdmin());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Social links could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sortOrder: String(links.length) });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(link: SocialLink) {
    setEditing(link);
    setForm({
      platform: link.platform,
      label: link.label,
      url: link.url,
      visible: link.visible,
      sortOrder: String(link.sortOrder),
    });
    setFormError("");
    setModalOpen(true);
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!form.label.trim()) {
      setFormError("A display label is required.");
      return;
    }
    if (!/^https?:\/\//i.test(form.url.trim())) {
      setFormError("Profile URL must start with http:// or https://.");
      return;
    }
    setSaving(true);
    try {
      const input: SocialInput = {
        platform: form.platform,
        label: form.label,
        url: form.url,
        visible: form.visible,
        sortOrder: Number.parseInt(form.sortOrder, 10) || 0,
      };
      if (editing) {
        await updateSocial(editing.id, input);
        toast(`Social link “${input.label.trim()}” updated.`);
      } else {
        await createSocial(input);
        toast(`Social link “${input.label.trim()}” added.`);
      }
      setModalOpen(false);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "The social link could not be saved.";
      setFormError(message);
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisible(link: SocialLink) {
    try {
      await updateSocial(link.id, {
        platform: link.platform,
        label: link.label,
        url: link.url,
        visible: !link.visible,
        sortOrder: link.sortOrder,
      });
      toast(link.visible ? `“${link.label}” hidden.` : `“${link.label}” is now visible.`);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update visibility.", "error");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteSocial(pendingDelete.id);
      toast(`Social link “${pendingDelete.label}” removed.`);
      setPendingDelete(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "The link could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Content / Social links"
        title="Social profiles"
        description="The three supplied profiles are included exactly as provided. Add, edit, reorder or hide links here; only visible links appear on the public site."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]">
            <Plus className="h-3.5 w-3.5" />
            Add profile
          </button>
        }
      />

      <Panel as="section">
        {loading ? (
          <LoadingState label="Loading social links" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load()} />
        ) : links.length === 0 ? (
          <EmptyState
            title="No social profiles"
            description="Add the profiles you want to show on the public website."
            action={
              <button type="button" onClick={openCreate} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]">
                <Plus className="h-3.5 w-3.5" />
                Add profile
              </button>
            }
          />
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {links.map((link) => {
              const valid = Boolean(safeExternalUrl(link.url));
              return (
                <li key={link.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.015] sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-paper/80">
                      <SocialIcon platform={link.platform} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[0.88rem] font-semibold text-paper">{link.label}</h2>
                        <StatusBadge tone={link.visible ? "success" : "neutral"} dot>
                          {link.visible ? "Visible" : "Hidden"}
                        </StatusBadge>
                        {!valid && <StatusBadge tone="danger">Invalid URL</StatusBadge>}
                        <span className="font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                          #{link.sortOrder}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-mono text-[0.66rem] text-muted">{link.url}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {valid && (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper"
                        aria-label={`Open ${link.label}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleVisible(link)}
                      className="inline-flex h-8 items-center rounded-lg border border-white/10 px-2.5 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
                    >
                      {link.visible ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(link)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(link)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                      aria-label={`Delete ${link.label}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? "Edit social profile" : "Add social profile"}
        description="Use the exact profile URL. Links open in a new tab with rel=noopener noreferrer."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="social-form" className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? "Save changes" : "Add profile"}
            </button>
          </>
        }
      >
        <form id="social-form" onSubmit={save} className="space-y-5">
          {formError && (
            <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-[0.76rem] leading-relaxed text-danger">
              {formError}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="social-platform" className="admin-label">Platform icon</label>
              <select
                id="social-platform"
                className="admin-input"
                value={form.platform}
                onChange={(event) => {
                  const platform = event.target.value;
                  const preset = PLATFORM_OPTIONS.find((option) => option.value === platform);
                  setForm((current) => ({
                    ...current,
                    platform,
                    label:
                      !editing && preset && preset.value !== "custom" ? preset.label : current.label,
                  }));
                }}
              >
                {PLATFORM_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="social-label" className="admin-label">Display label *</label>
              <input
                id="social-label"
                className="admin-input"
                value={form.label}
                onChange={(event) => update("label", event.target.value)}
                placeholder="e.g. GitHub"
                maxLength={60}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="social-url" className="admin-label">Profile URL *</label>
            <input
              id="social-url"
              type="url"
              className="admin-input font-mono !text-[0.74rem]"
              value={form.url}
              onChange={(event) => update("url", event.target.value)}
              placeholder="https://…"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
              <Toggle
                checked={form.visible}
                onChange={(value) => update("visible", value)}
                label="Visible on public site"
                description="Hidden profiles remain saved but are not shown."
              />
            </div>
            <div>
              <label htmlFor="social-order" className="admin-label">Sort order</label>
              <input
                id="social-order"
                type="number"
                className="admin-input"
                value={form.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
              />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={`Remove “${pendingDelete?.label || "profile"}”?`}
        description="The profile will be removed from the public site at the next rebuild. This action cannot be undone."
        confirmLabel="Remove profile"
        busy={deleting}
      />
    </div>
  );
}
