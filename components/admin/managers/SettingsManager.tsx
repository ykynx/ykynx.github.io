"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Globe2, LoaderCircle, RefreshCw, Save, Settings } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel, PanelHeader } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/States";
import { Toggle } from "@/components/admin/Toggle";
import { useToast } from "@/components/admin/ToastProvider";
import { getSettingsForAdmin, requestSiteRebuild, saveSettingsForAdmin } from "@/lib/admin";
import type { SectionKey, SiteSettings } from "@/lib/types";
import { SITE_URL } from "@/lib/supabase";

const SECTION_COPY: { key: SectionKey; label: string; description: string }[] = [
  { key: "about", label: "About", description: "Portrait, biography, milestones and goals." },
  { key: "projects", label: "Projects", description: "Project portfolio and project detail pages." },
  { key: "creative", label: "Creative", description: "Creative experiments and visual studies." },
  { key: "journal", label: "Journal", description: "Published writing and article pages." },
  { key: "contact", label: "Contact", description: "Contact form, direct email and social links." },
];

export function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [rebuilding, setRebuilding] = useState(false);
  const [rebuildResult, setRebuildResult] = useState<{ ok: boolean; message: string } | null>(null);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setSettings(await getSettingsForAdmin());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Website settings could not be loaded.");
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

  function toggleSection(key: SectionKey, value: boolean) {
    setSettings((current) =>
      current ? { ...current, sections: { ...current.sections, [key]: value } } : current,
    );
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    setFormError("");
    const siteUrl = settings.siteUrl.trim().replace(/\/+$/, "");
    if (siteUrl && !/^https?:\/\/[^\s]+$/i.test(siteUrl)) {
      setFormError("Site URL must be a full address such as https://ykynx.github.io.");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveSettingsForAdmin({ ...settings, siteUrl });
      setSettings(saved);
      toast("Website settings saved. Rebuild the public site to publish them.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Settings could not be saved.";
      setFormError(message);
      toast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function rebuild() {
    setRebuilding(true);
    setRebuildResult(null);
    const result = await requestSiteRebuild();
    setRebuildResult(result);
    setRebuilding(false);
    toast(result.message, result.ok ? "success" : "error");
  }

  if (loading) {
    return (
      <div>
        <PageHeader eyebrow="Configuration" title="Website settings" description="Loading configuration." />
        <Panel><LoadingState label="Loading settings" /></Panel>
      </div>
    );
  }

  if (!settings) {
    return (
      <div>
        <PageHeader eyebrow="Configuration" title="Website settings" />
        <Panel><ErrorState message={loadError || "Settings are unavailable."} onRetry={() => void load()} /></Panel>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Website settings"
        description="Control metadata, homepage copy, public sections and deployment. Social links live under Content → Social links; personal biography lives under Content → Personal info."
        actions={
          <button type="submit" form="settings-form" className="btn btn-ember !min-h-9 !px-4 !text-[0.62rem]" disabled={saving}>
            {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save settings
          </button>
        }
      />

      <form id="settings-form" onSubmit={save} className="space-y-5">
        {formError && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-[0.78rem] leading-relaxed text-danger">
            {formError}
          </div>
        )}

        <div className="grid gap-5 xl:grid-cols-2">
          <Panel as="section" className="p-5">
            <PanelHeader
              className="!px-0 !pt-0"
              title="Site metadata"
              description="Used in page titles, search results, Open Graph previews and the sitemap."
              action={<Globe2 className="h-4 w-4 text-dim" />}
            />
            <div className="space-y-4">
              <div>
                <label htmlFor="settings-title" className="admin-label">Site title</label>
                <input
                  id="settings-title"
                  className="admin-input"
                  value={settings.siteTitle}
                  onChange={(event) => update("siteTitle", event.target.value)}
                  maxLength={80}
                />
              </div>
              <div>
                <label htmlFor="settings-url" className="admin-label">Canonical public URL</label>
                <input
                  id="settings-url"
                  type="url"
                  className="admin-input font-mono !text-[0.74rem]"
                  value={settings.siteUrl}
                  onChange={(event) => update("siteUrl", event.target.value)}
                  placeholder="https://ykynx.github.io"
                />
                <p className="mt-1.5 text-[0.66rem] leading-relaxed text-dim">
                  Canonical links, Open Graph URLs and sitemap entries use this address. The
                  current deployment target is {SITE_URL}.
                </p>
              </div>
              <div>
                <label htmlFor="settings-description" className="admin-label">Meta description</label>
                <textarea
                  id="settings-description"
                  className="admin-input min-h-[6rem] resize-y leading-relaxed"
                  value={settings.metaDescription}
                  onChange={(event) => update("metaDescription", event.target.value)}
                  maxLength={320}
                />
              </div>
            </div>
          </Panel>

          <Panel as="section" className="p-5">
            <PanelHeader
              className="!px-0 !pt-0"
              title="Homepage content"
              description="Editorial framing for the hero and contact call-to-action."
              action={<Settings className="h-4 w-4 text-dim" />}
            />
            <div className="space-y-4">
              <div>
                <label htmlFor="settings-eyebrow" className="admin-label">Hero eyebrow</label>
                <input
                  id="settings-eyebrow"
                  className="admin-input"
                  value={settings.heroEyebrow}
                  onChange={(event) => update("heroEyebrow", event.target.value)}
                  maxLength={80}
                />
              </div>
              <div>
                <label htmlFor="settings-descriptor" className="admin-label">Hero descriptor</label>
                <textarea
                  id="settings-descriptor"
                  className="admin-input min-h-[5rem] resize-y leading-relaxed"
                  value={settings.heroDescriptor}
                  onChange={(event) => update("heroDescriptor", event.target.value)}
                  maxLength={300}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-explore" className="admin-label">Explore button label</label>
                  <input
                    id="settings-explore"
                    className="admin-input"
                    value={settings.exploreLabel}
                    onChange={(event) => update("exploreLabel", event.target.value)}
                    maxLength={30}
                  />
                </div>
                <div>
                  <label htmlFor="settings-contact-label" className="admin-label">Contact button label</label>
                  <input
                    id="settings-contact-label"
                    className="admin-input"
                    value={settings.contactLabel}
                    onChange={(event) => update("contactLabel", event.target.value)}
                    maxLength={30}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="settings-contact-heading" className="admin-label">Contact heading</label>
                <input
                  id="settings-contact-heading"
                  className="admin-input"
                  value={settings.contactHeading}
                  onChange={(event) => update("contactHeading", event.target.value)}
                  maxLength={100}
                />
              </div>
              <div>
                <label htmlFor="settings-footer-note" className="admin-label">Footer note</label>
                <textarea
                  id="settings-footer-note"
                  className="admin-input min-h-[4.5rem] resize-y leading-relaxed"
                  value={settings.footerNote}
                  onChange={(event) => update("footerNote", event.target.value)}
                  placeholder="Optional short note shown in the footer."
                  maxLength={300}
                />
              </div>
            </div>
          </Panel>
        </div>

        <Panel as="section" className="p-5">
          <PanelHeader
            className="!px-0 !pt-0"
            title="Public sections"
            description="Turn a section off to hide it from navigation, the homepage, the sitemap and direct visits. Existing content stays saved."
          />
          <div className="grid gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 xl:grid-cols-5">
            {SECTION_COPY.map((section) => (
              <div key={section.key} className="bg-[#0b0e12] p-4">
                <Toggle
                  checked={settings.sections[section.key]}
                  onChange={(value) => toggleSection(section.key, value)}
                  label={section.label}
                  description={section.description}
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[0.68rem] leading-relaxed text-dim">
            Disabling Contact also hides the hero contact button. Disabling a section whose
            content is empty keeps empty pages out of search results.
          </p>
        </Panel>

        <Panel as="section" className="p-5">
          <PanelHeader
            className="!px-0 !pt-0"
            title="Deployment & publishing"
            description="The public site is a static export on GitHub Pages. The admin writes to Supabase immediately; public pages update on the next rebuild."
            action={<RefreshCw className="h-4 w-4 text-dim" />}
          />
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-[0.78rem] font-medium text-paper/90">How publishing works</p>
              <ul className="mt-3 space-y-2 text-[0.72rem] leading-relaxed text-muted">
                <li>• The public build reads from Supabase at build time and is exported to static HTML.</li>
                <li>• GitHub Actions rebuilds automatically every 15 minutes and on every push to main.</li>
                <li>• New project and journal slugs also work immediately through the static 404 fallback, which reads Supabase in the browser.</li>
                <li>• To publish instantly, trigger the workflow now. This needs the optional trigger-rebuild Edge Function and its GITHUB_TOKEN secret.</li>
              </ul>
            </div>
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div>
                <p className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-dim">Live site</p>
                <a
                  href={settings.siteUrl || SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-[0.82rem] text-paper transition hover:text-ember"
                >
                  {settings.siteUrl || SITE_URL}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://github.com/ykynx/ykynx.github.io/actions/workflows/deploy.yml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-[0.7rem] text-muted transition hover:text-paper"
                >
                  Open GitHub Actions
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <button
                type="button"
                onClick={() => void rebuild()}
                disabled={rebuilding}
                className="btn btn-outline !min-h-9 !px-4 !text-[0.6rem]"
              >
                {rebuilding ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                {rebuilding ? "Requesting rebuild…" : "Rebuild public site"}
              </button>
            </div>
          </div>
          {rebuildResult && (
            <p
              className={`mt-3 rounded-lg border px-4 py-3 text-[0.74rem] leading-relaxed ${
                rebuildResult.ok
                  ? "border-success/25 bg-success/10 text-success"
                  : "border-amber/25 bg-amber/10 text-amber"
              }`}
            >
              {rebuildResult.message}
            </p>
          )}
        </Panel>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-ember !min-h-9 !px-5 !text-[0.62rem]" disabled={saving}>
            {saving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save settings
          </button>
        </div>
      </form>
    </div>
  );
}
