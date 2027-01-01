export type SectionKey = "about" | "projects" | "creative" | "journal" | "contact";

export interface AssetManifest {
  videos: string[];
  audio: string[];
}

export interface Milestone {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  ownerName: string;
  siteTitle: string;
  siteUrl: string;
  metaDescription: string;
  heroEyebrow: string;
  heroDescriptor: string;
  exploreLabel: string;
  contactLabel: string;
  aboutIntro: string;
  bio: string;
  philosophy: string;
  interests: string[];
  skills: string[];
  milestones: Milestone[];
  contactHeading: string;
  contactBlurb: string;
  contactEmail: string;
  footerNote: string;
  sections: Record<SectionKey, boolean>;
  updatedAt?: number;
}

export interface ExternalLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  description: string;
  status: string;
  technologies: string[];
  images: string[];
  externalLinks: ExternalLink[];
  category: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  published: boolean;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  visible: boolean;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export type JournalStatus = "draft" | "published";

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage: string;
  status: JournalStatus;
  publishedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface CreativeWork {
  id: string;
  title: string;
  description: string;
  image: string;
  link: string;
  visible: boolean;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: number;
}

export interface MediaItem {
  id: string;
  storagePath: string;
  publicUrl: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: number;
}

export interface ActivityLog {
  id: string;
  adminId: string | null;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  metadata: Record<string, unknown>;
  createdAt: number;
}

export interface LoginEvent {
  id: number;
  email: string;
  success: boolean;
  reason: string;
  userAgent: string;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  type: "message" | "error" | "security" | "system" | string;
  severity: "info" | "warning" | "error" | "success" | "critical" | string;
  title: string;
  body: string;
  link: string;
  readAt: number | null;
  createdAt: number;
}

export interface UptimeSample {
  id: number;
  checkedAt: number;
  status: "up" | "degraded" | "down";
  responseTimeMs: number;
  source: string;
  details: Record<string, unknown>;
  error: string;
}

export interface ErrorEvent {
  id: string;
  createdAt: number;
  source: string;
  severity: "info" | "warning" | "error" | "critical";
  message: string;
  stack: string;
  route: string;
  method: string;
  statusCode: number | null;
  digest: string;
  resolvedAt: number | null;
  metadata: Record<string, unknown>;
}

export interface BackupRecord {
  id: string;
  note: string;
  sizeBytes: number;
  createdAt: number;
}

export interface AnalyticsTotals {
  pageviews: number;
  visitors: number;
  sessions: number;
}

export interface TrafficSeriesPoint extends AnalyticsTotals {
  date: string;
}

export interface AnalyticsSummary {
  rangeDays: number;
  from: number;
  to: number;
  totals: AnalyticsTotals;
  series: TrafficSeriesPoint[];
  topPages: { path: string; views: number; visitors: number }[];
  sources: { source: string; sessions: number; share: number }[];
  countries: { country: string; sessions: number; share: number }[];
  devices: { deviceType: string; sessions: number; share: number }[];
  browsers: { browser: string; sessions: number; share: number }[];
  generatedAt: number;
}

export interface RealtimeVisitor {
  id: string;
  path: string;
  source: string;
  deviceType: string;
  browser: string;
  country: string;
  lastSeenAt: number;
  startedAt: number;
  pageviews: number;
}

export interface RealtimeSummary {
  activeVisitors: number;
  activeSessions: number;
  visitors: RealtimeVisitor[];
  generatedAt: number;
}

export interface VitalMetricSummary {
  metric: string;
  p75: number;
  samples: number;
  good: number;
  needsImprovement: number;
  poor: number;
}

export interface VitalRecent {
  id: number;
  metric: string;
  value: number;
  rating: string;
  path: string;
  createdAt: number;
}

export interface VitalsSummary {
  rangeDays: number;
  generatedAt: number;
  sampleCount: number;
  metrics: VitalMetricSummary[];
  recent: VitalRecent[];
}

export interface RecentChange {
  type: "project" | "goal" | "journal" | "creative";
  id: string;
  title: string;
  updatedAt: number;
  href: string;
}

export interface UptimeSummary {
  rangeDays: number;
  sampleCount: number;
  availability: number | null;
  averageResponseMs: number | null;
  last: UptimeSample | null;
  samples: UptimeSample[];
  series: { date: string; up: number; degraded: number; down: number; total: number }[];
}

export interface OverviewData {
  generatedAt: number;
  rangeDays: number;
  analytics: AnalyticsSummary;
  realtime: RealtimeSummary;
  counts: {
    projects: number;
    publishedProjects: number;
    featuredProjects: number;
    goals: number;
    publishedGoals: number;
    journalPosts: number;
    publishedPosts: number;
    drafts: number;
    creativeWorks: number;
    visibleCreative: number;
    socialLinks: number;
    unreadMessages: number;
    unresolvedErrors: number;
  };
  system: {
    website: {
      status: "up" | "degraded" | "down" | "unknown";
      checkedAt: number | null;
      responseTimeMs: number | null;
    };
    database: { connected: boolean; latencyMs: number | null };
    api: { healthy: boolean; message: string };
    errors: { unresolved: number; last24h: number };
  };
  uptime: { availability: number | null; sampleCount: number; averageResponseMs: number | null };
  recentActivity: ActivityLog[];
  recentChanges: RecentChange[];
}

export interface DatabaseStats {
  generatedAt: number;
  databaseBytes: number;
  connections: number;
  maxConnections: number;
  serverVersion: string;
  mediaBytes: number;
  mediaObjects: number;
  counts: Record<string, number>;
}
