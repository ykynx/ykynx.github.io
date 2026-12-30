"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ExternalLink,
  FolderKanban,
  LoaderCircle,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/admin/Panel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { Modal, ConfirmDialog } from "@/components/admin/Modal";
import { Toggle } from "@/components/admin/Toggle";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createProject,
  deleteProject,
  listProjectsAdmin,
  updateProject,
  type ProjectInput,
} from "@/lib/admin-content";
import type { ExternalLink as ProjectLink, Project } from "@/lib/types";
import { cn, formatRelativeTime, safeExternalUrl, slugify } from "@/lib/utils";

interface FormState {
  name: string;
  slug: string;
  description: string;
  status: string;
  technologies: string;
  images: string[];
  externalLinks: ProjectLink[];
  category: string;
  featured: boolean;
  published: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  slug: "",
  description: "",
  status: "",
  technologies: "",
  images: [],
  externalLinks: [],
  category: "",
  featured: false,
  published: true,
  sortOrder: "0",
};

function toForm(project: Project): FormState {
  return {
    name: project.name,
    slug: project.slug,
    description: project.description,
    status: project.status,
    technologies: project.technologies.join(", "),
    images: project.images,
    externalLinks: project.externalLinks,
    category: project.category,
    featured: project.featured,
    published: project.published,
    sortOrder: String(project.sortOrder),
  };
}

function toInput(form: FormState): ProjectInput {
  return {
    name: form.name,
    slug: form.slug,
    description: form.description,
    status: form.status,
    technologies: form.technologies.split(",").map((item) => item.trim()).filter(Boolean),
    images: form.images,
    externalLinks: form.externalLinks,
    category: form.category,
    featured: form.featured,
    published: form.published,
    sortOrder: Number.parseInt(form.sortOrder, 10) || 0,
  };
}

export function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const handledQuery = useRef(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setProjects(await listProjectsAdmin());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Projects could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, published: true });
    setSlugTouched(false);
    setFormError("");
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((project: Project) => {
    setEditing(project);
    setForm(toForm(project));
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
      const project = projects.find((item) => item.id === editId);
      if (project) openEdit(project);
    }
  }, [loading, projects, openCreate, openEdit]);

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    if (window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateLink(index: number, key: keyof ProjectLink, value: string) {
    setForm((current) => ({
      ...current,
      externalLinks: current.externalLinks.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [key]: value } : link,
      ),
    }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Project name is required.");
      return;
    }
    const links = form.externalLinks.filter((link) => link.label.trim() || link.url.trim());
    for (const link of links) {
      if (!/^https?:\/\//i.test(link.url.trim())) {
        setFormError(`Link “${link.label || link.url}” must start with http:// or https://.`);
        return;
      }
    }
    setSaving(true);
    try {
      const input = toInput({ ...form, externalLinks: links });
      if (editing) {
        const saved = await updateProject(editing.id, input);
        toast(`Project “${saved.name}” updated.`);
      } else {
        const saved = await createProject(input);
        toast(`Project “${saved.name}” created.`);
      }
      setModalOpen(false);
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "The project could not be saved.";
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
      await deleteProject(pendingDelete.id);
      toast(`Project “${pendingDelete.name}” deleted.`);
      setPendingDelete(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "The project could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Create, edit, publish and feature projects. Desktop Pet is the supplied project and starts as the featured item; every other field is yours to fill or leave empty."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]">
            <Plus className="h-3.5 w-3.5" />
            New project
          </button>
        }
      />

      <Panel as="section">
        {loading ? (
          <LoadingState label="Loading projects" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load()} />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create your first project. Only what you write is published — nothing is generated on your behalf."
            icon={<FolderKanban className="h-5 w-5" />}
            action={
              <button type="button" onClick={openCreate} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]">
                <Plus className="h-3.5 w-3.5" />
                Create project
              </button>
            }
          />
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-dim">
                {projects.length} {projects.length === 1 ? "project" : "projects"}
              </p>
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-dim">
                {projects.filter((project) => project.published).length} published
              </p>
            </div>
            <ul className="divide-y divide-white/[0.06]">
              {projects.map((project) => (
                <li key={project.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.015] lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="project-pattern relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 sm:block">
                      {project.images[0] ? (
                        <Image
                          src={project.images[0]}
                          alt=""
                          fill
                          sizes="96px"
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-serif text-2xl text-paper/30">
                          {project.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[0.92rem] font-semibold text-paper">{project.name}</h2>
                        {project.featured && (
                          <StatusBadge tone="ember">
                            <Star className="h-2.5 w-2.5" />
                            Featured
                          </StatusBadge>
                        )}
                        <StatusBadge tone={project.published ? "success" : "neutral"} dot>
                          {project.published ? "Published" : "Hidden"}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 font-mono text-[0.6rem] text-dim">
                        /projects/{project.slug}/
                      </p>
                      <p className="mt-1.5 line-clamp-2 max-w-2xl text-[0.75rem] leading-relaxed text-muted">
                        {project.description || "No description has been added."}
                      </p>
                      <p className="mt-1.5 flex flex-wrap gap-x-3 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-dim">
                        <span>{project.category || "No category"}</span>
                        <span>{project.status || "No status"}</span>
                        <span>{project.technologies.length} technologies</span>
                        <span>{project.images.length} images</span>
                        <span>Updated {formatRelativeTime(project.updatedAt)}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {safeExternalUrl(project.externalLinks[0]?.url || "") && (
                      <a
                        href={project.externalLinks[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper"
                        aria-label={`Open ${project.name} external link`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(project)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                      aria-label={`Delete ${project.name}`}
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
        title={editing ? `Edit “${editing.name}”` : "New project"}
        description="Only the fields you fill are shown on the public site. Empty fields are not invented or filled in."
        size="xl"
        footer={
          <>
            <button type="button" onClick={closeModal} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              Cancel
            </button>
            <button
              type="submit"
              form="project-form"
              className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]"
              disabled={saving}
            >
              {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? "Save changes" : "Create project"}
            </button>
          </>
        }
      >
        <form id="project-form" onSubmit={save} className="space-y-6">
          {formError && (
            <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-[0.76rem] leading-relaxed text-danger">
              {formError}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="project-name" className="admin-label">Project name *</label>
              <input
                id="project-name"
                className="admin-input"
                value={form.name}
                onChange={(event) => {
                  const value = event.target.value;
                  setForm((current) => ({
                    ...current,
                    name: value,
                    slug: slugTouched || editing ? current.slug : slugify(value),
                  }));
                }}
                placeholder="Project name"
                maxLength={140}
                required
              />
            </div>
            <div>
              <label htmlFor="project-slug" className="admin-label">URL slug *</label>
              <input
                id="project-slug"
                className="admin-input font-mono !text-[0.74rem]"
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value);
                }}
                placeholder="my-project"
                maxLength={80}
              />
              <p className="mt-1.5 text-[0.66rem] text-dim">Public URL: /projects/{form.slug || "slug"}/</p>
            </div>
          </div>

          <div>
            <label htmlFor="project-description" className="admin-label">Description</label>
            <textarea
              id="project-description"
              className="admin-input min-h-[8rem] resize-y leading-relaxed"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Write only what you want to say about this project."
              maxLength={8000}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="project-category" className="admin-label">Category</label>
              <input
                id="project-category"
                className="admin-input"
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                placeholder="e.g. Tool, Experiment"
                maxLength={80}
              />
            </div>
            <div>
              <label htmlFor="project-status" className="admin-label">Status</label>
              <input
                id="project-status"
                className="admin-input"
                value={form.status}
                onChange={(event) => update("status", event.target.value)}
                placeholder="Leave blank or write your own"
                maxLength={80}
              />
            </div>
            <div>
              <label htmlFor="project-order" className="admin-label">Sort order</label>
              <input
                id="project-order"
                type="number"
                className="admin-input"
                value={form.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="project-tech" className="admin-label">Technologies</label>
            <input
              id="project-tech"
              className="admin-input"
              value={form.technologies}
              onChange={(event) => update("technologies", event.target.value)}
              placeholder="Comma-separated; leave empty if none are confirmed"
            />
          </div>

          <div className="grid gap-3 rounded-xl border border-white/[0.07] bg-white/[0.015] p-4 sm:grid-cols-2">
            <Toggle
              checked={form.featured}
              onChange={(value) => update("featured", value)}
              label="Featured project"
              description="Shown first on the homepage and portfolio."
            />
            <Toggle
              checked={form.published}
              onChange={(value) => update("published", value)}
              label="Published"
              description="Visible on the public website after the next rebuild."
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="admin-label !mb-0">Images</span>
              <span className="font-mono text-[0.54rem] uppercase tracking-[0.12em] text-dim">
                {form.images.length} saved
              </span>
            </div>
            {form.images.length > 0 && (
              <div className="mb-3 grid gap-3 sm:grid-cols-2">
                {form.images.map((image, index) => (
                  <div key={`${image}-${index}`} className="relative aspect-[16/9] overflow-hidden rounded-lg border border-white/10 bg-black/30">
                    <Image src={image} alt={`Project image ${index + 1}`} fill sizes="360px" unoptimized className="object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        update("images", form.images.filter((_, imageIndex) => imageIndex !== index))
                      }
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-paper transition hover:bg-danger hover:text-ink"
                      aria-label={`Remove image ${index + 1}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <ImageUploader
              value=""
              onChange={(url) => {
                if (url) update("images", [...form.images, url]);
              }}
              label="Add an image"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="admin-label !mb-0">External links</span>
              <button
                type="button"
                onClick={() =>
                  update("externalLinks", [...form.externalLinks, { label: "", url: "" }])
                }
                className="inline-flex items-center gap-1.5 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-muted transition hover:text-ember"
              >
                <Plus className="h-3 w-3" />
                Add link
              </button>
            </div>
            {form.externalLinks.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 px-4 py-4 text-[0.72rem] text-dim">
                No links added. Only add addresses you own or want to share.
              </p>
            ) : (
              <div className="space-y-2.5">
                {form.externalLinks.map((link, index) => (
                  <div key={index} className="grid gap-2 sm:grid-cols-[0.8fr_1.4fr_auto]">
                    <input
                      className="admin-input"
                      placeholder="Label"
                      value={link.label}
                      onChange={(event) => updateLink(index, "label", event.target.value)}
                      aria-label={`Link ${index + 1} label`}
                    />
                    <input
                      className="admin-input"
                      placeholder="https://…"
                      value={link.url}
                      onChange={(event) => updateLink(index, "url", event.target.value)}
                      aria-label={`Link ${index + 1} URL`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        update("externalLinks", form.externalLinks.filter((_, linkIndex) => linkIndex !== index))
                      }
                      className="flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger sm:justify-self-auto"
                      aria-label={`Remove link ${index + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.015] px-3.5 py-3 text-[0.7rem] leading-relaxed text-dim">
            <Upload className="h-3.5 w-3.5 shrink-0 text-ember" />
            Uploads go to the public “media” bucket in Supabase Storage. The public website
            picks up saved changes at its next GitHub Pages rebuild.
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={`Delete “${pendingDelete?.name || "project"}”?`}
        description="This permanently removes the project from the database. Uploaded images remain in the media bucket unless you delete them in Supabase Storage."
        confirmLabel="Delete project"
        busy={deleting}
      />
    </div>
  );
}
