import type { SiteSettings } from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  ownerName: "Your Name",
  siteTitle: "Personal Universe",
  siteUrl: "https://ykynx.github.io",
  metaDescription:
    "A personal digital universe: selected work, experiments, writing and a living portrait, written and shaped by its owner.",
  heroEyebrow: "Personal digital universe",
  heroDescriptor: "A living archive of work, experiments and ideas.",
  exploreLabel: "Explore",
  contactLabel: "Contact",
  aboutIntro: "",
  bio: "",
  philosophy: "",
  interests: [],
  skills: [],
  milestones: [],
  contactHeading: "Start a conversation",
  contactBlurb: "",
  contactEmail: "",
  footerNote: "",
  sections: {
    about: true,
    projects: true,
    creative: true,
    journal: true,
    contact: true,
  },
};

export const SEED_SOCIAL_LINKS = [
  { platform: "github", label: "GitHub", url: "https://github.com/ykynx" },
  { platform: "youtube", label: "YouTube", url: "https://www.youtube.com/@xvyaz" },
  { platform: "twitch", label: "Twitch", url: "https://www.twitch.tv/y7kace" },
  { platform: "instagram", label: "Instagram", url: "https://www.instagram.com/7.yazzz/" },
  { platform: "discord", label: "Discord", url: "https://discord.gg/9JwmfhtdpB" },
  { platform: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@7.yazzz" },
];

export const PLATFORM_OPTIONS = [
  { value: "github", label: "GitHub" },
  { value: "youtube", label: "YouTube" },
  { value: "twitch", label: "Twitch" },
  { value: "instagram", label: "Instagram" },
  { value: "discord", label: "Discord" },
  { value: "tiktok", label: "TikTok" },
  { value: "x", label: "X" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "website", label: "Website" },
  { value: "custom", label: "Custom link" },
];

export const NAV_SECTIONS: Array<{ key: keyof SiteSettings["sections"]; label: string; href: string }> = [
  { key: "about", label: "About", href: "/about" },
  { key: "projects", label: "Projects", href: "/projects" },
  { key: "creative", label: "Creative", href: "/creative" },
  { key: "journal", label: "Journal", href: "/journal" },
  { key: "contact", label: "Contact", href: "/contact" },
];
