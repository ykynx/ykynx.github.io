import type { MetadataRoute } from "next";
import { getPublicSettings } from "@/lib/public-data";
import { BASE_PATH } from "@/lib/supabase";

export const dynamic = "force-static";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getPublicSettings();
  const base = BASE_PATH || "";
  return {
    name: `${settings.ownerName} — ${settings.siteTitle}`,
    short_name: settings.ownerName,
    description: settings.metaDescription,
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#050607",
    theme_color: "#050607",
    icons: [
      { src: `${base}/favicon.png`, sizes: "64x64", type: "image/png" },
      { src: `${base}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" },
    ],
  };
}
