import type { ReactNode } from "react";
import { getPublicSettings, getPublicSocials } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Telemetry } from "@/components/Telemetry";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, socials] = await Promise.all([getPublicSettings(), getPublicSocials()]);

  return (
    <div className="relative flex min-h-screen flex-col bg-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>
      <SiteHeader settings={settings} socials={socials} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} socials={socials} />
      <Telemetry />
    </div>
  );
}
