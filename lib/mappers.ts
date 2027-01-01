import { DEFAULT_SETTINGS, SEED_SOCIAL_LINKS } from "./defaults";
import type {
  CreativeWork,
  ExternalLink,
  Goal,
  JournalPost,
  Milestone,
  Project,
  SiteSettings,
  SocialLink,
} from "./types";

type Row = Record<string, unknown>;

export function toMs(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function bool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function linksArray(value: unknown): ExternalLink[] {
  if (!Array.isArray(value)) return [];
  const links: ExternalLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const label = text(record.label).trim();
    const url = text(record.url).trim();
    if (label && /^https?:\/\//i.test(url)) links.push({ label, url });
  }
  return links;
}

function milestonesArray(value: unknown): Milestone[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Row => Boolean(item) && typeof item === "object")
    .map((item, index) => ({
      id: text(item.id) || `milestone-${index}`,
      year: text(item.year),
      title: text(item.title),
      description: text(item.description),
    }))
    .filter((item) => item.title || item.description || item.year);
}

export function normalizeSettings(raw: unknown): SiteSettings {
  const source = raw && typeof raw === "object" ? (raw as Row) : {};
  const ownerName = text(source.ownerName, DEFAULT_SETTINGS.ownerName).trim();
  const siteTitle = text(source.siteTitle, DEFAULT_SETTINGS.siteTitle).trim();
  const rawSections =
    source.sections && typeof source.sections === "object" ? (source.sections as Row) : {};
  const sections = { ...DEFAULT_SETTINGS.sections };
  (Object.keys(sections) as (keyof SiteSettings["sections"])[]).forEach((key) => {
    if (typeof rawSections[key] === "boolean") sections[key] = rawSections[key] as boolean;
  });

  return {
    ownerName:
      !ownerName || ownerName === "Your Name" ? DEFAULT_SETTINGS.ownerName : ownerName,
    siteTitle:
      !siteTitle || siteTitle === "Personal Universe" ? DEFAULT_SETTINGS.siteTitle : siteTitle,
    siteUrl: text(source.siteUrl, DEFAULT_SETTINGS.siteUrl),
    metaDescription: text(source.metaDescription, DEFAULT_SETTINGS.metaDescription),
    heroEyebrow: text(source.heroEyebrow, DEFAULT_SETTINGS.heroEyebrow),
    heroDescriptor: text(source.heroDescriptor, DEFAULT_SETTINGS.heroDescriptor),
    exploreLabel: text(source.exploreLabel, DEFAULT_SETTINGS.exploreLabel) || "Explore",
    contactLabel: text(source.contactLabel, DEFAULT_SETTINGS.contactLabel) || "Contact",
    aboutIntro: text(source.aboutIntro),
    bio: text(source.bio),
    philosophy: text(source.philosophy),
    interests: stringArray(source.interests),
    skills: stringArray(source.skills),
    milestones: milestonesArray(source.milestones),
    contactHeading: text(source.contactHeading, DEFAULT_SETTINGS.contactHeading) || "Start a conversation",
    contactBlurb: text(source.contactBlurb),
    contactEmail: text(source.contactEmail),
    footerNote: text(source.footerNote),
    sections,
  };
}

export function mapProject(row: Row): Project {
  return {
    id: text(row.id),
    slug: text(row.slug),
    name: text(row.name, "Untitled project"),
    description: text(row.description),
    status: text(row.status),
    technologies: stringArray(row.technologies),
    images: stringArray(row.images),
    externalLinks: linksArray(row.external_links),
    category: text(row.category),
    featured: bool(row.featured),
    published: bool(row.published, true),
    sortOrder: num(row.sort_order),
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
  };
}

export function mapGoal(row: Row): Goal {
  return {
    id: text(row.id),
    title: text(row.title, "Untitled goal"),
    description: text(row.description),
    category: text(row.category),
    published: bool(row.published),
    sortOrder: num(row.sort_order),
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
  };
}

export function mapSocial(row: Row): SocialLink {
  return {
    id: text(row.id),
    platform: text(row.platform, "custom"),
    label: text(row.label, "Link"),
    url: text(row.url),
    visible: bool(row.visible, true),
    sortOrder: num(row.sort_order),
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
  };
}

export function mapJournalPost(row: Row): JournalPost {
  const status = row.status === "published" ? "published" : "draft";
  return {
    id: text(row.id),
    slug: text(row.slug),
    title: text(row.title, "Untitled entry"),
    excerpt: text(row.excerpt),
    body: text(row.body),
    coverImage: text(row.cover_image),
    status,
    publishedAt: row.published_at ? toMs(row.published_at) : null,
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
  };
}

export function mapCreative(row: Row): CreativeWork {
  return {
    id: text(row.id),
    title: text(row.title, "Untitled work"),
    description: text(row.description),
    image: text(row.image),
    link: text(row.link),
    visible: bool(row.visible, true),
    sortOrder: num(row.sort_order),
    createdAt: toMs(row.created_at),
    updatedAt: toMs(row.updated_at),
  };
}

export function mapMessage(row: Row) {
  return {
    id: text(row.id),
    name: text(row.name),
    email: text(row.email),
    message: text(row.message),
    read: bool(row.read),
    createdAt: toMs(row.created_at),
  };
}

export function mapMedia(row: Row) {
  return {
    id: text(row.id),
    storagePath: text(row.storage_path),
    publicUrl: text(row.public_url),
    originalName: text(row.original_name),
    mimeType: text(row.mime_type),
    size: num(row.size),
    createdAt: toMs(row.created_at),
  };
}

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: "fallback-desktop-pet",
    slug: "desktop-pet",
    name: "Desktop Pet",
    description: "",
    status: "",
    technologies: [],
    images: [],
    externalLinks: [],
    category: "",
    featured: true,
    published: true,
    sortOrder: 0,
    createdAt: 0,
    updatedAt: 0,
  },
];

export const FALLBACK_SOCIALS: SocialLink[] = SEED_SOCIAL_LINKS.map((item, index) => ({
  id: `fallback-${item.platform}`,
  platform: item.platform,
  label: item.label,
  url: item.url,
  visible: true,
  sortOrder: index,
  createdAt: 0,
  updatedAt: 0,
}));

export function fallbackSettings(): SiteSettings {
  return {
    ...DEFAULT_SETTINGS,
    siteUrl: "https://ykynx.github.io",
    sections: { ...DEFAULT_SETTINGS.sections },
  };
}
