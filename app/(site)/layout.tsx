import type { ReactNode } from "react";
import { getPublicSettings, getPublicSocials } from "@/lib/public-data";
import { getAssetManifest } from "@/lib/assets";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Telemetry } from "@/components/Telemetry";
import { SiteShell } from "@/components/SiteShell";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, socials] = await Promise.all([getPublicSettings(), getPublicSocials()]);
  const assets = getAssetManifest();

  return (
    <SiteShell assets={assets} className="relative flex min-h-screen flex-col bg-ink">
      <SiteHeader settings={settings} socials={socials} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} socials={socials} />
      <Telemetry />
    </SiteShell>
  );
}
