import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

export const SUPABASE_URL = url;
export const SUPABASE_ANON_KEY = anonKey;
export const isSupabaseConfigured = Boolean(url && anonKey);

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (browserClient) return browserClient;
  try {
    browserClient = createClient(url, anonKey, {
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
 * Used only while statically generating pages in Node. It uses the public anon
 * key and is subject to the same row-level security as the browser client.
 */
export function getSupabaseBuildClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch (error) {
    console.error("Unable to create the Supabase build client", error);
    return null;
  }
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ykynx.github.io"
).replace(/\/+$/, "");

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
