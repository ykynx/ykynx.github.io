import type { MetadataRoute } from "next";
import { getPublicSettings } from "@/lib/public-data";
import { BASE_PATH, SITE_URL } from "@/lib/supabase";

export const dynamic = "force-static";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getPublicSettings();
  const root = `${(settings.siteUrl || SITE_URL).replace(/\/+$/, "")}${BASE_PATH}`;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/admin", "/api/"],
      },
    ],
    sitemap: `${root}/sitemap.xml`,
    host: root,
  };
}
