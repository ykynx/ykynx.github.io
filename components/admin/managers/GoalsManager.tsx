"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/admin/Panel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";
import { Toggle } from "@/components/admin/Toggle";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createGoal,
  deleteGoal,
  listGoalsAdmin,
  reorderGoals,
  updateGoal,
  type GoalInput,
} from "@/lib/admin-content";
import type { Goal } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

interface FormState {
  title: string;
  description: string;
  category: string;
  published: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  category: "",
  published: false,
  sortOrder: "0",
};

export function GoalsManager() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reordering, setReordering] = useState(false);
  const handledQuery = useRef(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setGoals(await listGoalsAdmin());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Goals could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sortOrder: String(goals.length) });
    setFormError("");
    setModalOpen(true);
  }, [goals.length]);

  const openEdit = useCallback((goal: Goal) => {
    setEditing(goal);
    setForm({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      published: goal.published,
      sortOrder: String(goal.sortOrder),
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
      const goal = goals.find((item) => item.id === editId);
      if (goal) openEdit(goal);
    }
  }, [loading, goals, openCreate, openEdit]);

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
      setFormError("A goal needs a title.");
      return;
    }
    setSaving(true);
    try {
      const input: GoalInput = {
        title: form.title,
        description: form.description,
        category: form.category,
        published: form.published,
        sortOrder: Number.parseInt(form.sortOrder, 10) || 0,
      };
      if (editing) {
        await updateGoal(editing.id, input);
        toast(`Goal “${input.title.trim()}” updated.`);
      } else {
        await createGoal(input);
        toast(`Goal “${input.title.trim()}” added.`);
      }
      setModalOpen(false);
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "The goal could not be saved.";
      setFormError(message);
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= goals.length) return;
    const next = [...goals];
    [next[index], next[target]] = [next[target], next[index]];
    setGoals(next);
    setReordering(true);
    try {
      await reorderGoals(next.map((goal) => goal.id));
      toast("Goal order saved.");
    } catch (error) {
      setGoals(goals);
      toast(error instanceof Error ? error.message : "Could not reorder goals.", "error");
    } finally {
      setReordering(false);
    }
  }

  async function togglePublished(goal: Goal) {
    try {
      await updateGoal(goal.id, {
        title: goal.title,
        description: goal.description,
        category: goal.category,
        published: !goal.published,
        sortOrder: goal.sortOrder,
      });
      toast(goal.published ? `“${goal.title}” hidden from the public site.` : `“${goal.title}” published.`);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not change visibility.", "error");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteGoal(pendingDelete.id);
      toast(`Goal “${pendingDelete.title}” deleted.`);
      setPendingDelete(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "The goal could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const publishedCount = goals.filter((goal) => goal.published).length;

  return (
    <div>
      <PageHeader
        eyebrow="Personal direction"
        title="Goals"
        description="Every goal here is written by you. Add, edit, reorder, publish, hide or delete them — nothing is suggested, prefilled or invented."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]">
            <Plus className="h-3.5 w-3.5" />
            Add goal
          </button>
        }
      />

      <Panel as="section">
        {loading ? (
          <LoadingState label="Loading goals" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load()} />
        ) : goals.length === 0 ? (
          <EmptyState
            title="Your goals list is empty"
            description="Nothing is displayed on the public website while this list is empty. Add your first goal whenever you are ready — only you can write it."
            icon={<Target className="h-5 w-5" />}
            action={
              <button type="button" onClick={openCreate} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]">
                <Plus className="h-3.5 w-3.5" />
                Write your first goal
              </button>
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-dim">
                {goals.length} {goals.length === 1 ? "goal" : "goals"} · {publishedCount} published
              </p>
              {reordering && (
                <span className="flex items-center gap-1.5 font-mono text-[0.54rem] uppercase tracking-[0.12em] text-dim">
                  <LoaderCircle className="h-3 w-3 animate-spin" />
                  Saving order
                </span>
              )}
            </div>
            <ul className="divide-y divide-white/[0.06]">
              {goals.map((goal, index) => (
                <li key={goal.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.015] sm:flex-row sm:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] font-mono text-[0.58rem] text-ember">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-[1.4rem] leading-none tracking-[-0.02em] text-paper">
                          {goal.title}
                        </h2>
                        <StatusBadge tone={goal.published ? "success" : "neutral"} dot>
                          {goal.published ? "Published" : "Hidden"}
                        </StatusBadge>
                        {goal.category && <StatusBadge tone="info">{goal.category}</StatusBadge>}
                      </div>
                      {goal.description ? (
                        <p className="mt-2 max-w-2xl whitespace-pre-line text-[0.78rem] leading-relaxed text-muted">
                          {goal.description}
                        </p>
                      ) : (
                        <p className="mt-2 text-[0.72rem] italic text-dim">No description added.</p>
                      )}
                      <p className="mt-2 font-mono text-[0.52rem] uppercase tracking-[0.1em] text-dim">
                        Updated {formatRelativeTime(goal.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void move(index, -1)}
                      disabled={index === 0 || reordering}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper disabled:opacity-30"
                      aria-label={`Move ${goal.title} up`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void move(index, 1)}
                      disabled={index === goals.length - 1 || reordering}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-white/25 hover:text-paper disabled:opacity-30"
                      aria-label={`Move ${goal.title} down`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePublished(goal)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-ember/40 hover:text-ember"
                      aria-label={goal.published ? `Hide ${goal.title}` : `Publish ${goal.title}`}
                      title={goal.published ? "Hide from public site" : "Publish to public site"}
                    >
                      {goal.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(goal)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                      aria-label={`Delete ${goal.title}`}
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
        title={editing ? "Edit goal" : "Add a goal"}
        description="This is your space. Write the goal in your own words, assign a category if useful, and choose when it becomes public."
        size="lg"
        footer={
          <>
            <button type="button" onClick={closeModal} className="btn btn-outline !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="goal-form" className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
              {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? "Save changes" : "Add goal"}
            </button>
          </>
        }
      >
        <form id="goal-form" onSubmit={save} className="space-y-5">
          {formError && (
            <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-[0.76rem] leading-relaxed text-danger">
              {formError}
            </div>
          )}
          <div>
            <label htmlFor="goal-title" className="admin-label">Goal title *</label>
            <input
              id="goal-title"
              className="admin-input"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Write your goal"
              maxLength={180}
              required
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="goal-description" className="admin-label">Description</label>
            <textarea
              id="goal-description"
              className="admin-input min-h-[8rem] resize-y leading-relaxed"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Optional detail — why it matters, how you will approach it, anything you want to say."
              maxLength={3000}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="goal-category" className="admin-label">Category</label>
              <input
                id="goal-category"
                className="admin-input"
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                placeholder="e.g. Craft, Health, Learning"
                maxLength={60}
              />
              <p className="mt-1.5 text-[0.66rem] text-dim">Published goals are grouped by category on the About page.</p>
            </div>
            <div>
              <label htmlFor="goal-order" className="admin-label">Sort order</label>
              <input
                id="goal-order"
                type="number"
                className="admin-input"
                value={form.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
              />
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
            <Toggle
              checked={form.published}
              onChange={(value) => update("published", value)}
              label="Publish goal"
              description="Off keeps the goal private. On shows it on the public About page after the next rebuild."
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={`Delete “${pendingDelete?.title || "goal"}”?`}
        description="This permanently removes the goal. It cannot be undone."
        confirmLabel="Delete goal"
        busy={deleting}
      />
    </div>
  );
}
