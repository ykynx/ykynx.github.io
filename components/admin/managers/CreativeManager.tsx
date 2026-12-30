"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ExternalLink, Image as ImageIcon, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/admin/Panel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { Toggle } from "@/components/admin/Toggle";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createCreative,
  deleteCreative,
  listCreativeAdmin,
  updateCreative,
  type CreativeInput,
} from "@/lib/admin-content";
import type { CreativeWork } from "@/lib/types";
import { formatRelativeTime, safeExternalUrl } from "@/lib/utils";

interface FormState {
  title: string;
  description: string;
  image: string;
  link: string;
  visible: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  image: "",
  link: "",
  visible: true,
  sortOrder: "0",
};

export function CreativeManager() {
  const [works, setWorks] = useState<CreativeWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CreativeWork | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<CreativeWork | null>(null);
  const [deleting, setDeleting] = useState(false);
  const handledQuery = useRef(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setWorks(await listCreativeAdmin());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Creative works could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sortOrder: String(works.length) });
    setFormError("");
    setModalOpen(true);
  }, [works.length]);

  const openEdit = useCallback((work: CreativeWork) => {
    setEditing(work);
    setForm({
      title: work.title,
      description: work.description,
      image: work.image,
      link: work.link,
      visible: work.visible,
      sortOrder: String(work.sortOrder),
    });
    setFormError("");
    setModalOpen(true);
  }, []);

  useEffect(() => {
    if (loading || handledQuery.current) return;
    handledQuery.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") openCreate();
    const editId = params.get("edit");
    if (editId) {
      const work = works.find((item) => item.id === editId);
      if (work) openEdit(work);
    }
  }, [loading, works, openCreate, openEdit]);

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!form.title.trim()) {
      setFormError("A title is required.");
      return;
    }
    if (form.link.trim() && !/^https?:\/\//i.test(form.link.trim())) {
      setFormError("External link must start with http:// or https://.");
      return;
    }
    setSaving(true);
    try {
      const input: CreativeInput = {
        title: form.title,
        description: form.description,
        image: form.image,
        link: form.link,
        visible: form.visible,
        sortOrder: Number.parseInt(form.sortOrder, 10) || 0,
      };
      if (editing) {
        await updateCreative(editing.id, input);
        toast(`Creative work “${input.title.trim()}” updated.`);
      } else {
        await createCreative(input);
        toast(`Creative work “${input.title.trim()}” added.`);
      }
      setModalOpen(false);
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "The creative work could not be saved.";
      setFormError(message);
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteCreative(pendingDelete.id);
      toast(`Creative work “${pendingDelete.title}” deleted.`);
      setPendingDelete(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "The work could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Content / Creative"
        title="Creative experiments"
        description="Add visual experiments with an optional image, description and external link. Control exactly which pieces are visible in the public studio."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]">
            <Plus className="h-3.5 w-3.5" />
            Add experiment
          </button>
        }
      />

      <Panel as="section">
        {loading ? (
          <LoadingState label="Loading creative works" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load()} />
        ) : works.length === 0 ? (
          <EmptyState
            title="No creative experiments yet"
            description="Add the first piece. The public studio shows a quiet empty state until you publish one."
            icon={<ImageIcon className="h-5 w-5" />}
            action={
              <button type="button" onClick={openCreate} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]">
                <Plus className="h-3.5 w-3.5" />
                Add experiment
              </button>
            }
          />
        ) : (
          <div className="grid gap-px bg-white/[0.06] sm:grid-cols-2 xl:grid-cols-3">
            {works.map((work) => {
              const link = safeExternalUrl(work.link);
              return (
                <article key={work.id} className="flex flex-col bg-[#0b0e12]">
                  <div className="project-pattern relative aspect-[16/10] overflow-hidden bg-[#07090c]">
                    {work.image ? (
                      <Image src={work.image} alt={work.title} fill sizes="420px" unoptimized className="object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-dim" />
                      </span>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <StatusBadge tone={work.visible ? "success" : "neutral"} dot>
                        {work.visible ? "Visible" : "Hidden"}
                      </StatusBadge>
                      <StatusBadge tone="neutral">#{work.sortOrder}</StatusBadge>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="font-serif text-[1.4rem] leading-tight tracking-[-0.02em] text-paper">
                      {work.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-[0.74rem] leading-relaxed text-muted">
                      {work.description || "No description added."}
                    </p>
                    <p className="mt-2 font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                      Updated {formatRelativeTime(work.updatedAt)}
                    </p>
                    <div className="mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-3.5">
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper"
                          aria-label={`Open ${work.title} link`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(work)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(work)}
                        className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                        aria-label={`Delete ${work.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Panel>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit “${editing.title}”` : "Add a creative experiment"}
        description="Describe it in your own words. Leave any field blank if it doesn't apply."
        size="lg"
        footer={
          <>
            <button type="button" onClick={closeModal} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="creative-form" className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? "Save changes" : "Add experiment"}
            </button>
          </>
        }
      >
        <form id="creative-form" onSubmit={save} className="space-y-5">
          {formError && (
            <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-[0.76rem] leading-relaxed text-danger">
              {formError}
            </div>
          )}
          <div>
            <label htmlFor="creative-title" className="admin-label">Title *</label>
            <input
              id="creative-title"
              className="admin-input"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Experiment title"
              maxLength={160}
              required
            />
          </div>
          <div>
            <label htmlFor="creative-description" className="admin-label">Description</label>
            <textarea
              id="creative-description"
              className="admin-input min-h-[7rem] resize-y leading-relaxed"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="What is it? What was explored?"
              maxLength={3000}
            />
          </div>
          <ImageUploader
            value={form.image}
            onChange={(url) => update("image", url)}
            label="Image"
            help="Optional · uploaded to Supabase Storage"
          />
          <div>
            <label htmlFor="creative-link" className="admin-label">External link</label>
            <input
              id="creative-link"
              type="url"
              className="admin-input"
              value={form.link}
              onChange={(event) => update("link", event.target.value)}
              placeholder="https://… (optional)"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
              <Toggle
                checked={form.visible}
                onChange={(value) => update("visible", value)}
                label="Visible in the public studio"
                description="Hidden works stay saved here but are not published."
              />
            </div>
            <div>
              <label htmlFor="creative-order" className="admin-label">Sort order</label>
              <input
                id="creative-order"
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
        title={`Delete “${pendingDelete?.title || "work"}”?`}
        description="The creative work will be removed permanently. Its uploaded image stays in Supabase Storage."
        confirmLabel="Delete work"
        busy={deleting}
      />
    </div>
  );
}
