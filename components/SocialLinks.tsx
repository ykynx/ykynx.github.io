"use client";

import { safeExternalUrl, cn } from "@/lib/utils";
import type { SocialLink } from "@/lib/types";
import { SocialIcon } from "./SocialIcon";
import { useI18n } from "./i18n/LanguageProvider";

export function SocialLinks({
  links,
  variant = "pills",
  className,
}: {
  links: SocialLink[];
  variant?: "pills" | "icons" | "list";
  className?: string;
}) {
  const { t } = useI18n();
  const visible = links
    .filter((link) => link.visible && safeExternalUrl(link.url))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (visible.length === 0) return null;

  if (variant === "icons") {
    return (
      <ul className={cn("flex flex-wrap items-center gap-2.5", className)}>
        {visible.map((link) => (
          <li key={link.id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={t("social.openInNew", { label: link.label })}
              title={link.label}
              className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.025] text-paper/80 transition duration-300 hover:-translate-y-0.5 hover:border-ember/60 hover:bg-ember hover:text-ink"
            >
              <SocialIcon platform={link.platform} className="h-[1.05rem] w-[1.05rem]" />
            </a>
          </li>
        ))}
      </ul>
    );
  }

  if (variant === "list") {
    return (
      <ul className={cn("divide-y divide-white/10", className)}>
        {visible.map((link) => (
          <li key={link.id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer me"
              className="group flex items-center justify-between gap-4 py-3.5 text-sm text-paper/80 transition hover:text-paper"
            >
              <span className="flex items-center gap-3">
                <SocialIcon platform={link.platform} className="h-4 w-4 text-muted transition group-hover:text-ember" />
                {link.label}
              </span>
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-dim transition group-hover:text-ember">
                {t("social.open")}
              </span>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-5 gap-y-2", className)}>
      {visible.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={t("social.openInNew", { label: link.label })}
            className="link-underline text-[0.72rem] font-medium uppercase tracking-[0.15em] text-paper/70 transition hover:text-paper"
          >
            <SocialIcon platform={link.platform} className="h-3.5 w-3.5" />
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
