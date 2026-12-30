import type { Metadata } from "next";
import { getPublicSettings, getPublicSocials } from "@/lib/public-data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Telemetry } from "@/components/Telemetry";
import { NotFoundContent } from "@/components/public/NotFoundContent";
import { RouteFallback } from "@/components/public/RouteFallback";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const [settings, socials] = await Promise.all([getPublicSettings(), getPublicSocials()]);

  return (
    <div className="relative flex min-h-screen flex-col bg-ink">
      <SiteHeader settings={settings} socials={socials} />
      <main id="main-content" className="flex-1">
        <RouteFallback>
          <NotFoundContent />
        </RouteFallback>
      </main>
      <SiteFooter settings={settings} socials={socials} />
      <Telemetry />
    </div>
  );
}
