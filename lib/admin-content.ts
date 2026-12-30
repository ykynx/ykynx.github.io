import type { SupabaseClient } from "@supabase/supabase-js";
import { errorMessage, logActivity, requireClient } from "./admin";
import {
  mapCreative,
  mapGoal,
  mapJournalPost,
  mapMedia,
  mapMessage,
  mapProject,
  mapSocial,
} from "./mappers";
import type {
  CreativeWork,
  ExternalLink,
  Goal,
  JournalPost,
  JournalStatus,
  MediaItem,
  Message,
  Project,
  SocialLink,
} from "./types";
import { slugify } from "./utils";

type Row = Record<string, unknown>;

function validateSlug(slug: string, fallback: string): string {
  const clean = slugify(slug || fallback);
  if (!clean) throw new Error("A URL slug is required.");
  return clean;
}

function cleanStringArray(values: string[]): string[] {
  return values.map((value) => value.trim()).filter(Boolean);
}

function cleanLinks(links: ExternalLink[]): ExternalLink[] {
  return links
    .map((link) => ({ label: link.label.trim(), url: link.url.trim() }))
    .filter((link) => {
      if (!link.label && !link.url) return false;
      if (!/^https?:\/\//i.test(link.url)) {
        throw new Error(`Link "${link.label || link.url}" must start with http:// or https://.`);
      }
      return true;
    })
    .map((link) => ({ label: link.label || link.url, url: link.url }));
}

// ── Projects ────────────────────────────────────────────────────────────────

export interface ProjectInput {
  name: string;
  slug: string;
  description: string;
  status: string;
  technologies: string[];
  images: string[];
  externalLinks: ExternalLink[];
  category: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

export async function listProjectsAdmin(): Promise<Project[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("projects")
    .select("*")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapProject);
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const client = requireClient();
  const name = input.name.trim();
  if (!name) throw new Error("Project name is required.");
  const payload = {
    name,
    slug: validateSlug(input.slug, name),
    description: input.description.trim(),
    status: input.status.trim(),
    technologies: cleanStringArray(input.technologies),
    images: cleanStringArray(input.images),
    external_links: cleanLinks(input.externalLinks),
    category: input.category.trim(),
    featured: input.featured,
    published: input.published,
    sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
  };
  const { data, error } = await client.from("projects").insert(payload).select("*").single();
  if (error) throw new Error(error.message);
  const project = mapProject(data as Row);
  await logActivity("project.create", "project", project.id, `Created project “${project.name}”`);
  return project;
}

export async function updateProject(id: string, input: ProjectInput): Promise<Project> {
  const client = requireClient();
  const name = input.name.trim();
  if (!name) throw new Error("Project name is required.");
  const { data, error } = await client
    .from("projects")
    .update({
      name,
      slug: validateSlug(input.slug, name),
      description: input.description.trim(),
      status: input.status.trim(),
      technologies: cleanStringArray(input.technologies),
      images: cleanStringArray(input.images),
      external_links: cleanLinks(input.externalLinks),
      category: input.category.trim(),
      featured: input.featured,
      published: input.published,
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const project = mapProject(data as Row);
  await logActivity("project.update", "project", project.id, `Updated project “${project.name}”`);
  return project;
}

export async function deleteProject(id: string): Promise<void> {
  const client = requireClient();
  const existing = await client.from("projects").select("name").eq("id", id).maybeSingle();
  const { error } = await client.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(
    "project.delete",
    "project",
    id,
    `Deleted project “${String((existing.data as Row | null)?.name || "Untitled")}”`,
  );
}

// ── Goals ───────────────────────────────────────────────────────────────────

export interface GoalInput {
  title: string;
  description: string;
  category: string;
  published: boolean;
  sortOrder: number;
}

export async function listGoalsAdmin(): Promise<Goal[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("goals")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapGoal);
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  const client = requireClient();
  const title = input.title.trim();
  if (!title) throw new Error("Goal title is required.");
  const { data, error } = await client
    .from("goals")
    .insert({
      title,
      description: input.description.trim(),
      category: input.category.trim(),
      published: input.published,
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const goal = mapGoal(data as Row);
  await logActivity("goal.create", "goal", goal.id, `Created goal “${goal.title}”`);
  return goal;
}

export async function updateGoal(id: string, input: GoalInput): Promise<Goal> {
  const client = requireClient();
  const title = input.title.trim();
  if (!title) throw new Error("Goal title is required.");
  const { data, error } = await client
    .from("goals")
    .update({
      title,
      description: input.description.trim(),
      category: input.category.trim(),
      published: input.published,
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const goal = mapGoal(data as Row);
  await logActivity("goal.update", "goal", goal.id, `Updated goal “${goal.title}”`);
  return goal;
}

export async function deleteGoal(id: string): Promise<void> {
  const client = requireClient();
  const existing = await client.from("goals").select("title").eq("id", id).maybeSingle();
  const { error } = await client.from("goals").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(
    "goal.delete",
    "goal",
    id,
    `Deleted goal “${String((existing.data as Row | null)?.title || "Untitled")}”`,
  );
}

export async function reorderGoals(orderedIds: string[]): Promise<void> {
  const client = requireClient();
  for (let index = 0; index < orderedIds.length; index += 1) {
    const { error } = await client.from("goals").update({ sort_order: index }).eq("id", orderedIds[index]);
    if (error) throw new Error(error.message);
  }
  await logActivity("goal.reorder", "goal", null, "Reordered goals");
}

// ── Social links ────────────────────────────────────────────────────────────

export interface SocialInput {
  platform: string;
  label: string;
  url: string;
  visible: boolean;
  sortOrder: number;
}

export async function listSocialsAdmin(): Promise<SocialLink[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("social_links")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapSocial);
}

function cleanSocial(input: SocialInput) {
  const label = input.label.trim();
  const url = input.url.trim();
  if (!label) throw new Error("A label is required.");
  if (!/^https?:\/\//i.test(url)) throw new Error("Profile URL must start with http:// or https://.");
  return {
    platform: input.platform.trim() || "custom",
    label,
    url,
    visible: input.visible,
    sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
  };
}

export async function createSocial(input: SocialInput): Promise<SocialLink> {
  const client = requireClient();
  const payload = cleanSocial(input);
  const { data, error } = await client.from("social_links").insert(payload).select("*").single();
  if (error) throw new Error(error.message);
  const link = mapSocial(data as Row);
  await logActivity("social.create", "social", link.id, `Added social link “${link.label}”`);
  return link;
}

export async function updateSocial(id: string, input: SocialInput): Promise<SocialLink> {
  const client = requireClient();
  const { data, error } = await client
    .from("social_links")
    .update(cleanSocial(input))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const link = mapSocial(data as Row);
  await logActivity("social.update", "social", link.id, `Updated social link “${link.label}”`);
  return link;
}

export async function deleteSocial(id: string): Promise<void> {
  const client = requireClient();
  const existing = await client.from("social_links").select("label").eq("id", id).maybeSingle();
  const { error } = await client.from("social_links").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(
    "social.delete",
    "social",
    id,
    `Deleted social link “${String((existing.data as Row | null)?.label || "Untitled")}”`,
  );
}

// ── Journal ─────────────────────────────────────────────────────────────────

export interface JournalInput {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage: string;
  status: JournalStatus;
}

export async function listJournalAdmin(): Promise<JournalPost[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("journal_posts")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapJournalPost);
}

export async function createJournalPost(input: JournalInput): Promise<JournalPost> {
  const client = requireClient();
  const title = input.title.trim();
  if (!title) throw new Error("Entry title is required.");
  const now = new Date().toISOString();
  const { data, error } = await client
    .from("journal_posts")
    .insert({
      title,
      slug: validateSlug(input.slug, title),
      excerpt: input.excerpt.trim(),
      body: input.body,
      cover_image: input.coverImage.trim(),
      status: input.status,
      published_at: input.status === "published" ? now : null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const post = mapJournalPost(data as Row);
  await logActivity("journal.create", "journal", post.id, `Created journal entry “${post.title}”`);
  return post;
}

export async function updateJournalPost(
  id: string,
  input: JournalInput,
  existing?: JournalPost,
): Promise<JournalPost> {
  const client = requireClient();
  const title = input.title.trim();
  if (!title) throw new Error("Entry title is required.");
  let publishedAt: string | null = null;
  if (input.status === "published") {
    publishedAt = existing?.publishedAt
      ? new Date(existing.publishedAt).toISOString()
      : new Date().toISOString();
  }
  const { data, error } = await client
    .from("journal_posts")
    .update({
      title,
      slug: validateSlug(input.slug, title),
      excerpt: input.excerpt.trim(),
      body: input.body,
      cover_image: input.coverImage.trim(),
      status: input.status,
      published_at: publishedAt,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const post = mapJournalPost(data as Row);
  await logActivity(
    input.status === "published" ? "journal.publish" : "journal.update",
    "journal",
    post.id,
    `${input.status === "published" ? "Published" : "Updated"} journal entry “${post.title}”`,
  );
  return post;
}

export async function deleteJournalPost(id: string): Promise<void> {
  const client = requireClient();
  const existing = await client.from("journal_posts").select("title").eq("id", id).maybeSingle();
  const { error } = await client.from("journal_posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(
    "journal.delete",
    "journal",
    id,
    `Deleted journal entry “${String((existing.data as Row | null)?.title || "Untitled")}”`,
  );
}

// ── Creative works ──────────────────────────────────────────────────────────

export interface CreativeInput {
  title: string;
  description: string;
  image: string;
  link: string;
  visible: boolean;
  sortOrder: number;
}

export async function listCreativeAdmin(): Promise<CreativeWork[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("creative_works")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapCreative);
}

function cleanCreative(input: CreativeInput) {
  const title = input.title.trim();
  if (!title) throw new Error("A title is required.");
  const link = input.link.trim();
  if (link && !/^https?:\/\//i.test(link)) {
    throw new Error("External link must start with http:// or https://.");
  }
  return {
    title,
    description: input.description.trim(),
    image: input.image.trim(),
    link,
    visible: input.visible,
    sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
  };
}

export async function createCreative(input: CreativeInput): Promise<CreativeWork> {
  const client = requireClient();
  const { data, error } = await client
    .from("creative_works")
    .insert(cleanCreative(input))
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const work = mapCreative(data as Row);
  await logActivity("creative.create", "creative", work.id, `Added creative work “${work.title}”`);
  return work;
}

export async function updateCreative(id: string, input: CreativeInput): Promise<CreativeWork> {
  const client = requireClient();
  const { data, error } = await client
    .from("creative_works")
    .update(cleanCreative(input))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const work = mapCreative(data as Row);
  await logActivity("creative.update", "creative", work.id, `Updated creative work “${work.title}”`);
  return work;
}

export async function deleteCreative(id: string): Promise<void> {
  const client = requireClient();
  const existing = await client.from("creative_works").select("title").eq("id", id).maybeSingle();
  const { error } = await client.from("creative_works").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(
    "creative.delete",
    "creative",
    id,
    `Deleted creative work “${String((existing.data as Row | null)?.title || "Untitled")}”`,
  );
}

// ── Messages ────────────────────────────────────────────────────────────────

export async function listMessages(): Promise<Message[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(250);
  if (error) throw new Error(error.message);
  return ((data as Row[]) || []).map(mapMessage);
}

export async function setMessageRead(id: string, read: boolean): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("messages").update({ read }).eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(read ? "message.read" : "message.unread", "message", id, read ? "Marked a message as read" : "Marked a message as unread");
}

export async function deleteMessage(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity("message.delete", "message", id, "Deleted a contact message");
}

// ── Media uploads (Supabase Storage) ────────────────────────────────────────

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export async function uploadMedia(file: File): Promise<MediaItem> {
  const client = requireClient();
  const ext = MIME_EXT[file.type];
  if (!ext) throw new Error("Only JPEG, PNG, WebP, AVIF or GIF images can be uploaded.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 8 MB or smaller.");

  const id = crypto.randomUUID();
  const storagePath = `${id}.${ext}`;
  const { error: uploadError } = await client.storage.from("media").upload(storagePath, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (uploadError) {
    throw new Error(
      `${uploadError.message}. Make sure supabase/schema.sql has been run so the public “media” bucket and its policies exist.`,
    );
  }
  const { data: publicData } = client.storage.from("media").getPublicUrl(storagePath);
  const { data, error } = await client
    .from("media")
    .insert({
      id,
      storage_path: storagePath,
      public_url: publicData.publicUrl,
      original_name: file.name.slice(0, 200),
      mime_type: file.type,
      size: file.size,
    })
    .select("*")
    .single();
  if (error) {
    await client.storage.from("media").remove([storagePath]);
    throw new Error(error.message);
  }
  return mapMedia(data as Row);
}

export async function safeAdminCall<T>(fn: () => Promise<T>): Promise<{ data: T | null; error: string }> {
  try {
    return { data: await fn(), error: "" };
  } catch (error) {
    return { data: null, error: errorMessage(error) };
  }
}
