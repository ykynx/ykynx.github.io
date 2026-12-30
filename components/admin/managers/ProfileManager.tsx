"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Plus, Save, Trash2, User } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/States";
import { useToast } from "@/components/admin/ToastProvider";
import { getSettingsForAdmin, saveSettingsForAdmin } from "@/lib/admin";
import type { Milestone, SiteSettings } from "@/lib/types";
import { isEmail } from "@/lib/utils";

function splitList(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ProfileManager() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [interestsText, setInterestsText] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const loaded = await getSettingsForAdmin();
      setSettings(loaded);
      setInterestsText(loaded.interests.join(", "));
      setSkillsText(loaded.skills.join(", "));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Personal information could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
  }

  function updateMilestone(id: string, key: keyof Milestone, value: string) {
    setSettings((current) =>
      current
        ? {
            ...current,
            milestones: current.milestones.map((milestone) =>
              milestone.id === id ? { ...milestone, [key]: value } : milestone,
            ),
          }
        : current,
    );
  }

  function addMilestone() {
    setSettings((current) =>
      current
        ? {
            ...current,
            milestones: [
              ...current.milestones,
              { id: crypto.randomUUID(), year: "", title: "", description: "" },
            ],
          }
        : current,
    );
  }

  function removeMilestone(id: string) {
    setSettings((current) =>
      current
        ? { ...current, milestones: current.milestones.filter((milestone) => milestone.id !== id) }
        : current,
    );
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    setFormError("");
    const ownerName = settings.ownerName.trim();
    if (!ownerName) {
      setFormError("The owner name cannot be empty — it is used in the wordmark and hero.");
      return;
    }
    const contactEmail = settings.contactEmail.trim();
    if (contactEmail && !isEmail(contactEmail)) {
      setFormError("The public contact email is not a valid email address.");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveSettingsForAdmin({
        ...settings,
        ownerName,
        contactEmail,
        interests: splitList(interestsText),
        skills: splitList(skillsText),
        milestones: settings.milestones
          .map((milestone) => ({
            ...milestone,
            year: milestone.year.trim(),
            title: milestone.title.trim(),
            description: milestone.description.trim(),
          }))
          .filter((milestone) => milestone.year || milestone.title || milestone.description),
      });
      setSettings(saved);
      setInterestsText(saved.interests.join(", "));
      setSkillsText(saved.skills.join(", "));
      toast("Personal information saved. The public site picks it up at the next rebuild.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Personal information could not be saved.";
      setFormError(message);
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader eyebrow="Content / Personal information" title="Personal information" description="Loading your profile." />
        <Panel><LoadingState label="Loading personal information" /></Panel>
      </div>
    );
  }

  if (!settings) {
    return (
      <div>
        <PageHeader eyebrow="Content / Personal information" title="Personal information" />
        <Panel>
          <ErrorState message={loadError || "Personal information is unavailable."} onRetry={() => void load()} />
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Content / Personal information"
        title="Your portrait, in your words"
        description="The site never invents biography, achievements, skills or goals. Everything shown publicly comes from what you write here — and everything can stay empty."
        actions={
          <button type="submit" form="profile-form" className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
            {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save changes
          </button>
        }
      />

      <form id="profile-form" onSubmit={save} className="space-y-5">
        {formError && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-[0.78rem] leading-relaxed text-danger">
            {formError}
          </div>
        )}

        <div className="grid gap-5 xl:grid-cols-2">
          <Panel as="section" className="p-5">
            <PanelHeader
              className="!px-0 !pt-0"
              title="Identity"
              description="Your real name drives the wordmark, hero title, page metadata and footer."
              action={<User className="h-4 w-4 text-dim" />}
            />
            <div className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="admin-label">Real name *</label>
                <input
                  id="profile-name"
                  className="admin-input"
                  value={settings.ownerName}
                  onChange={(event) => update("ownerName", event.target.value)}
                  placeholder="Your real name"
                  maxLength={100}
                  required
                />
                <p className="mt-1.5 text-[0.66rem] text-dim">
                  The wordmark and hero are generated from this name. The default “Your Name” is only a placeholder.
                </p>
              </div>
              <div>
                <label htmlFor="profile-contact-email" className="admin-label">Public contact email (optional)</label>
                <input
                  id="profile-contact-email"
                  type="email"
                  className="admin-input"
                  value={settings.contactEmail}
                  onChange={(event) => update("contactEmail", event.target.value)}
                  placeholder="owner@example.com"
                  maxLength={254}
                />
              </div>
            </div>
          </Panel>

          <Panel as="section" className="p-5">
            <PanelHeader
              className="!px-0 !pt-0"
              title="Introduction & contact copy"
              description="Short editorial text used on the About page and contact area."
            />
            <div className="space-y-4">
              <div>
                <label htmlFor="profile-intro" className="admin-label">About introduction</label>
                <textarea
                  id="profile-intro"
                  className="admin-input min-h-[6rem] resize-y leading-relaxed"
                  value={settings.aboutIntro}
                  onChange={(event) => update("aboutIntro", event.target.value)}
                  placeholder="A short introduction in your own words. Leave empty to omit it."
                  maxLength={1000}
                />
              </div>
              <div>
                <label htmlFor="profile-contact-blurb" className="admin-label">Contact blurb</label>
                <textarea
                  id="profile-contact-blurb"
                  className="admin-input min-h-[5rem] resize-y leading-relaxed"
                  value={settings.contactBlurb}
                  onChange={(event) => update("contactBlurb", event.target.value)}
                  placeholder="Optional context for people who want to get in touch."
                  maxLength={1000}
                />
              </div>
            </div>
          </Panel>
        </div>

        <Panel as="section" className="p-5">
          <PanelHeader
            className="!px-0 !pt-0"
            title="Biography & philosophy"
            description="Paragraphs are separated by a blank line. Empty sections are not displayed as personal claims."
          />
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="profile-bio" className="admin-label">Biography</label>
              <textarea
                id="profile-bio"
                className="admin-input min-h-[16rem] resize-y leading-relaxed"
                value={settings.bio}
                onChange={(event) => update("bio", event.target.value)}
                placeholder="Write your biography. Nothing is prefilled."
                maxLength={12000}
              />
              <p className="mt-1.5 text-right font-mono text-[0.54rem] uppercase tracking-[0.12em] text-dim">
                {settings.bio.length} characters
              </p>
            </div>
            <div>
              <label htmlFor="profile-philosophy" className="admin-label">Personal philosophy</label>
              <textarea
                id="profile-philosophy"
                className="admin-input min-h-[16rem] resize-y leading-relaxed"
                value={settings.philosophy}
                onChange={(event) => update("philosophy", event.target.value)}
                placeholder="A belief, principle or way of seeing things, in your own words."
                maxLength={4000}
              />
            </div>
          </div>
        </Panel>

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel as="section" className="p-5">
            <PanelHeader
              className="!px-0 !pt-0"
              title="Interests"
              description="Separate with commas or new lines. Empty means the section is hidden."
            />
            <textarea
              aria-label="Interests"
              className="admin-input min-h-[8rem] resize-y leading-relaxed"
              value={interestsText}
              onChange={(event) => setInterestsText(event.target.value)}
              placeholder="Interest one, interest two…"
            />
            {splitList(interestsText).length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {splitList(interestsText).map((item, index) => (
                  <li key={`${item}-${index}`} className="rounded-full border border-white/10 px-3 py-1.5 text-[0.7rem] text-paper/75">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel as="section" className="p-5">
            <PanelHeader
              className="!px-0 !pt-0"
              title="Skills"
              description="Separate with commas or new lines. Only add what you want to state publicly."
            />
            <textarea
              aria-label="Skills"
              className="admin-input min-h-[8rem] resize-y leading-relaxed"
              value={skillsText}
              onChange={(event) => setSkillsText(event.target.value)}
              placeholder="Skill one, skill two…"
            />
            {splitList(skillsText).length > 0 && (
              <ol className="mt-3 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {splitList(skillsText).map((item, index) => (
                  <li key={`${item}-${index}`} className="flex items-center gap-3 py-2 text-[0.74rem] text-paper/75">
                    <span className="font-mono text-[0.54rem] text-ember">{String(index + 1).padStart(2, "0")}</span>
                    {item}
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        <Panel as="section" className="p-5">
          <PanelHeader
            className="!px-0 !pt-0"
            title="Personal milestones"
            description="A timeline is shown on the About page only when you add at least one entry."
            action={
              <button
                type="button"
                onClick={addMilestone}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember"
              >
                <Plus className="h-3 w-3" />
                Add milestone
              </button>
            }
          />
          {settings.milestones.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 px-5 py-8 text-center">
              <p className="text-[0.8rem] text-paper/70">No milestones added</p>
              <p className="mt-1 text-[0.7rem] text-dim">Leave this empty or add only real moments you want to share.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {settings.milestones.map((milestone, index) => (
                <div key={milestone.id} className="grid gap-3 rounded-xl border border-white/[0.07] bg-white/[0.015] p-4 md:grid-cols-[7rem_1fr_1.4fr_auto]">
                  <div>
                    <label htmlFor={`milestone-year-${milestone.id}`} className="admin-label">Year</label>
                    <input
                      id={`milestone-year-${milestone.id}`}
                      className="admin-input"
                      value={milestone.year}
                      onChange={(event) => updateMilestone(milestone.id, "year", event.target.value)}
                      placeholder="2026"
                      maxLength={20}
                    />
                  </div>
                  <div>
                    <label htmlFor={`milestone-title-${milestone.id}`} className="admin-label">Title</label>
                    <input
                      id={`milestone-title-${milestone.id}`}
                      className="admin-input"
                      value={milestone.title}
                      onChange={(event) => updateMilestone(milestone.id, "title", event.target.value)}
                      placeholder="Milestone"
                      maxLength={140}
                    />
                  </div>
                  <div>
                    <label htmlFor={`milestone-desc-${milestone.id}`} className="admin-label">Description</label>
                    <input
                      id={`milestone-desc-${milestone.id}`}
                      className="admin-input"
                      value={milestone.description}
                      onChange={(event) => updateMilestone(milestone.id, "description", event.target.value)}
                      placeholder="Optional detail"
                      maxLength={400}
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeMilestone(milestone.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                      aria-label={`Remove milestone ${index + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#090c10]/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
          <p className="text-[0.72rem] leading-relaxed text-dim">
            Goals are managed separately so they can be reordered, published and grouped by category.
          </p>
          <div className="flex items-center gap-2">
            <a href="/admin/goals" className="btn btn-outline !min-h-8 !px-3 !text-[0.56rem]">
              Open Goals
            </a>
            <button type="submit" className="btn btn-ember !min-h-8 !px-4 !text-[0.58rem]" disabled={saving}>
              {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
