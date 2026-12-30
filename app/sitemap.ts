import type { MetadataRoute } from "next";
import {
  getPublicPosts,
  getPublicProjects,
  getPublicSettings,
} from "@/lib/public-data";
import { BASE_PATH, SITE_URL } from "@/lib/supabase";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects, posts] = await Promise.all([
    getPublicSettings(),
    getPublicProjects(),
    getPublicPosts(),
  ]);
  const root = `${(settings.siteUrl || SITE_URL).replace(/\/+$/, "")}${BASE_PATH}`;
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${root}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
  ];

  const staticPages: Array<{ path: string; enabled: boolean; priority: number }> = [
    { path: "about", enabled: settings.sections.about, priority: 0.8 },
    { path: "projects", enabled: settings.sections.projects, priority: 0.9 },
    { path: "creative", enabled: settings.sections.creative, priority: 0.7 },
    { path: "journal", enabled: settings.sections.journal, priority: 0.7 },
    { path: "contact", enabled: settings.sections.contact, priority: 0.6 },
  ];

  for (const page of staticPages) {
    if (page.enabled) {
      entries.push({
        url: `${root}/${page.path}/`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: page.priority,
      });
    }
  }

  if (settings.sections.projects) {
    for (const project of projects) {
      entries.push({
        url: `${root}/projects/${project.slug}/`,
        lastModified: project.updatedAt ? new Date(project.updatedAt) : now,
        changeFrequency: "monthly",
        priority: project.featured ? 0.8 : 0.6,
      });
    }
  }

  if (settings.sections.journal) {
    for (const post of posts) {
      entries.push({
        url: `${root}/journal/${post.slug}/`,
        lastModified: new Date(post.updatedAt || post.publishedAt || post.createdAt || Date.now()),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
