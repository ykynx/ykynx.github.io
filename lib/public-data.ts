import { cache } from "react";
import { getSupabaseBuildClient } from "./supabase";
import {
  FALLBACK_PROJECTS,
  FALLBACK_SOCIALS,
  fallbackSettings,
  mapCreative,
  mapGoal,
  mapJournalPost,
  mapProject,
  mapSocial,
  normalizeSettings,
} from "./mappers";
import type {
  CreativeWork,
  Goal,
  JournalPost,
  Project,
  SiteSettings,
  SocialLink,
} from "./types";

type Row = Record<string, unknown>;

export const getPublicSettings = cache(async (): Promise<SiteSettings> => {
  const client = getSupabaseBuildClient();
  if (!client) return fallbackSettings();
  try {
    const { data, error } = await client
      .from("site_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return fallbackSettings();
    return normalizeSettings((data as Row).data);
  } catch (error) {
    console.warn("Using fallback settings during static build", error);
    return fallbackSettings();
  }
});

export const getPublicProjects = cache(async (): Promise<Project[]> => {
  const client = getSupabaseBuildClient();
  if (!client) return FALLBACK_PROJECTS;
  try {
    const { data, error } = await client
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error || !data) return FALLBACK_PROJECTS;
    return (data as Row[]).map(mapProject);
  } catch (error) {
    console.warn("Using fallback projects during static build", error);
    return FALLBACK_PROJECTS;
  }
});

export const getPublicProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const client = getSupabaseBuildClient();
  if (!client) return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
  try {
    const { data, error } = await client
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
    if (!data) return null;
    return mapProject(data as Row);
  } catch {
    return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
  }
});

export const getPublicSocials = cache(async (): Promise<SocialLink[]> => {
  const client = getSupabaseBuildClient();
  if (!client) return FALLBACK_SOCIALS;
  try {
    const { data, error } = await client
      .from("social_links")
      .select("*")
      .eq("visible", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error || !data) return FALLBACK_SOCIALS;
    return (data as Row[]).map(mapSocial);
  } catch {
    return FALLBACK_SOCIALS;
  }
});

export const getPublicGoals = cache(async (): Promise<Goal[]> => {
  const client = getSupabaseBuildClient();
  if (!client) return [];
  try {
    const { data, error } = await client
      .from("goals")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error || !data) return [];
    return (data as Row[]).map(mapGoal);
  } catch {
    return [];
  }
});

export const getPublicPosts = cache(async (): Promise<JournalPost[]> => {
  const client = getSupabaseBuildClient();
  if (!client) return [];
  try {
    const { data, error } = await client
      .from("journal_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return (data as Row[]).map(mapJournalPost);
  } catch {
    return [];
  }
});

export const getPublicPostBySlug = cache(async (slug: string): Promise<JournalPost | null> => {
  const client = getSupabaseBuildClient();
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
});

export const getPublicCreative = cache(async (): Promise<CreativeWork[]> => {
  const client = getSupabaseBuildClient();
  if (!client) return [];
  try {
    const { data, error } = await client
      .from("creative_works")
      .select("*")
      .eq("visible", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return (data as Row[]).map(mapCreative);
  } catch {
    return [];
  }
});
