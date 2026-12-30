import type { MetadataRoute } from "next";
import { BASE_PATH, SITE_URL } from "@/lib/supabase";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const root = `${SITE_URL}${BASE_PATH}`;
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
