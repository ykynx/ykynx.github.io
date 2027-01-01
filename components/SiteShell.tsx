"use client";

import type { ReactNode } from "react";
import type { AssetManifest } from "@/lib/types";
import { LanguageProvider, useI18n } from "./i18n/LanguageProvider";
import { AudioExperience } from "./AudioExperience";

function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
    >
      {t("common.skip")}
    </a>
  );
}

export function SiteShell({
  assets,
  children,
  className,
}: {
  assets: AssetManifest;
  children: ReactNode;
  className?: string;
}) {
  return (
    <LanguageProvider className={className}>
      <SkipLink />
      {children}
      <AudioExperience tracks={assets.audio} />
    </LanguageProvider>
  );
}
