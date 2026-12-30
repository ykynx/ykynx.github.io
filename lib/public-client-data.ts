import { getSupabaseBrowserClient } from "./supabase";
import {
  FALLBACK_PROJECTS,
  mapJournalPost,
  mapProject,
} from "./mappers";
import type { JournalPost, Project } from "./types";

type Row = Record<string, unknown>;

/** Browser lookups used by the static-site 404 route fallback. */
export async function fetchPublicProjectInBrowser(slug: string): Promise<Project | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
  try {
    const { data, error } = await client
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error || !data) return null;
    return mapProject(data as Row);
  } catch {
    return null;
  }
}

export async function fetchPublicPostInBrowser(slug: string): Promise<JournalPost | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from("journal_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !data) return null;
    return mapJournalPost(data as Row);
  } catch {
    return null;
  }
}
