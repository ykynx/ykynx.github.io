"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ExternalLink,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/admin/Panel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createJournalPost,
  deleteJournalPost,
  listJournalAdmin,
  updateJournalPost,
  type JournalInput,
} from "@/lib/admin-content";
import type { JournalPost, JournalStatus } from "@/lib/types";
import { formatDate, formatRelativeTime, slugify } from "@/lib/utils";

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage: string;
  status: JournalStatus;
}

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  coverImage: "",
  status: "draft",
};

export function JournalManager() {
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JournalPost | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState<"draft" | "published" | "">("");
  const [formError, setFormError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<JournalPost | null>(null);
  const [deleting, setDeleting] = useState(false);
  const handledQuery = useRef(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setPosts(await listJournalAdmin());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Journal entries could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormError("");
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((post: JournalPost) => {
    setEditing(post);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      body: post.body,
      coverImage: post.coverImage,
      status: post.status,
    });
    setSlugTouched(true);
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
      const post = posts.find((item) => item.id === editId);
      if (post) openEdit(post);
    }
  }, [loading, posts, openCreate, openEdit]);

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveStatus(status: JournalStatus) {
    setFormError("");
    if (!form.title.trim()) {
      setFormError("A title is required before saving.");
      return;
    }
    setSaving(status);
    try {
      const input: JournalInput = {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        body: form.body,
        coverImage: form.coverImage,
        status,
      };
      if (editing) {
        await updateJournalPost(editing.id, input, editing);
        toast(status === "published" ? "Journal entry published." : "Journal entry saved as a draft.");
      } else {
        await createJournalPost(input);
        toast(status === "published" ? "Journal entry published." : "Draft saved.");
      }
      setModalOpen(false);
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "The entry could not be saved.";
      setFormError(message);
      toast(message, "error");
    } finally {
      setSaving("");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteJournalPost(pendingDelete.id);
      toast(`Journal entry “${pendingDelete.title}” deleted.`);
      setPendingDelete(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "The entry could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const publishedCount = posts.filter((post) => post.status === "published").length;
  const draftCount = posts.length - publishedCount;

  return (
    <div>
      <PageHeader
        eyebrow="Content / Journal"
        title="Journal"
        description="Write articles in Markdown, keep them as private drafts, publish or unpublish at any time, and delete what you no longer want."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]">
            <Plus className="h-3.5 w-3.5" />
            New entry
          </button>
        }
      />

      <Panel as="section">
        {loading ? (
          <LoadingState label="Loading journal entries" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load()} />
        ) : posts.length === 0 ? (
          <EmptyState
            title="The journal is empty"
            description="Start with a draft. Nothing is published until you choose to publish it."
            icon={<FileText className="h-5 w-5" />}
            action={
              <button type="button" onClick={openCreate} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]">
                <Plus className="h-3.5 w-3.5" />
                Write a first entry
              </button>
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-dim">
                {posts.length} entries · {publishedCount} published · {draftCount} drafts
              </p>
            </div>
            <ul className="divide-y divide-white/[0.06]">
              {posts.map((post) => (
                <li key={post.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.015] sm:flex-row sm:items-start">
                  <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#07090c] sm:block">
                    {post.coverImage ? (
                      <Image src={post.coverImage} alt="" fill sizes="96px" unoptimized className="object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center">
                        <FileText className="h-5 w-5 text-dim" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-[1.35rem] leading-none tracking-[-0.02em] text-paper">
                        {post.title}
                      </h2>
                      <StatusBadge tone={post.status === "published" ? "success" : "warning"} dot>
                        {post.status === "published" ? "Published" : "Draft"}
                      </StatusBadge>
                    </div>
                    <p className="mt-1.5 font-mono text-[0.58rem] text-dim">/journal/{post.slug}/</p>
                    <p className="mt-2 line-clamp-2 max-w-2xl text-[0.76rem] leading-relaxed text-muted">
                      {post.excerpt || (post.body ? post.body.slice(0, 160) : "No content yet.")}
                    </p>
                    <p className="mt-2 font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                      {post.status === "published" && post.publishedAt
                        ? `Published ${formatDate(post.publishedAt)} · `
                        : ""}
                      Updated {formatRelativeTime(post.updatedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {post.status === "published" && (
                      <a
                        href={`/journal/${post.slug}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper"
                        aria-label={`View ${post.title} on the public site`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(post)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(post)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                      aria-label={`Delete ${post.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Edit “${editing.title}”` : "New journal entry"}
        description="Markdown is supported: headings, lists, links, quotes and code blocks. Raw HTML is not rendered."
        size="xl"
        footer={
          <>
            <button type="button" onClick={closeModal} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]" disabled={Boolean(saving)}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void saveStatus("draft")}
              disabled={Boolean(saving)}
              className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]"
            >
              {saving === "draft" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save draft
            </button>
            <button
              type="button"
              onClick={() => void saveStatus("published")}
              disabled={Boolean(saving)}
              className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]"
            >
              {saving === "published" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing?.status === "published" ? "Update published entry" : "Publish"}
            </button>
          </>
        }
      >
        <div className="space-y-6">
          {formError && (
            <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-[0.76rem] leading-relaxed text-danger">
              {formError}
            </div>
          )}

          {editing && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-4 py-3">
              <p className="text-[0.74rem] text-muted">
                Current status:{" "}
                <span className={editing.status === "published" ? "text-success" : "text-amber"}>
                  {editing.status === "published" ? "Published" : "Draft"}
                </span>
              </p>
              <p className="text-[0.68rem] text-dim">
                “Save draft” unpublishes a published entry until you publish again.
              </p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="journal-title" className="admin-label">Title *</label>
              <input
                id="journal-title"
                className="admin-input"
                value={form.title}
                onChange={(event) => {
                  const value = event.target.value;
                  setForm((current) => ({
                    ...current,
                    title: value,
                    slug: slugTouched || editing ? current.slug : slugify(value),
                  }));
                }}
                placeholder="Entry title"
                maxLength={180}
                required
              />
            </div>
            <div>
              <label htmlFor="journal-slug" className="admin-label">URL slug *</label>
              <input
                id="journal-slug"
                className="admin-input font-mono !text-[0.74rem]"
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value);
                }}
                placeholder="entry-slug"
                maxLength={80}
              />
              <p className="mt-1.5 text-[0.66rem] text-dim">/journal/{form.slug || "slug"}/</p>
            </div>
          </div>

          <div>
            <label htmlFor="journal-excerpt" className="admin-label">Excerpt</label>
            <textarea
              id="journal-excerpt"
              className="admin-input min-h-[5rem] resize-y leading-relaxed"
              value={form.excerpt}
              onChange={(event) => update("excerpt", event.target.value)}
              placeholder="A short summary shown in the journal index and metadata."
              maxLength={600}
            />
          </div>

          <div>
            <label htmlFor="journal-body" className="admin-label">Body (Markdown)</label>
            <textarea
              id="journal-body"
              className="admin-input min-h-[20rem] resize-y font-mono !text-[0.76rem] !leading-relaxed"
              value={form.body}
              onChange={(event) => update("body", event.target.value)}
              placeholder={"Write your entry…\n\n## A heading\n\nA paragraph, a list, a quote — whatever the piece needs."}
            />
            <p className="mt-1.5 text-right font-mono text-[0.54rem] uppercase tracking-[0.12em] text-dim">
              {form.body.length} characters
            </p>
          </div>

          <div className="max-w-md">
            <ImageUploader
              value={form.coverImage}
              onChange={(url) => update("coverImage", url)}
              label="Cover image"
              help="Optional · JPEG, PNG, WebP, AVIF or GIF"
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={`Delete “${pendingDelete?.title || "entry"}”?`}
        description="The entry will be permanently removed from the database and disappear from the public journal at the next rebuild."
        confirmLabel="Delete entry"
        busy={deleting}
      />
    </div>
  );
}
