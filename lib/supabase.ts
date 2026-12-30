import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The URL and publishable key are public client configuration. They are safe
// to ship in a static site when database access is enforced by RLS.
const url = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dvaixmflckjatwvjbbqy.supabase.co"
).trim();
const publishableKey = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_51FN-LI6i3C7Xc-mkbpg_g_v4IeR3Du"
).trim();

export const SUPABASE_URL = url;
// Keep the existing export name to avoid breaking current imports.
export const SUPABASE_ANON_KEY = publishableKey;
export const isSupabaseConfigured = Boolean(url && publishableKey);

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (browserClient) return browserClient;
  try {
    browserClient = createClient(url, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (error) {
    console.error("Unable to create the Supabase browser client", error);
    return null;
  }
  return browserClient;
}

/**
 * Used only while statically generating pages in Node. It uses the public
 * publishable key and is subject to the same row-level security as the browser.
 */
export function getSupabaseBuildClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch (error) {
    console.error("Unable to create the Supabase build client", error);
    return null;
  }
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ykynx.github.io"
).replace(/\\/+$/, "");

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
