import { BASE_PATH, SITE_URL } from "./supabase";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export function ogImage(alt: string) {
  return [
    {
      url: `${BASE_PATH}/og-image.png`,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
      alt,
    },
  ];
}

export const DEFAULT_OG_ALT = "Personal Universe — a personal digital universe";

export function canonicalUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${BASE_PATH}${clean}`;
}
