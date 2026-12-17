import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase connection. Both values are public (the publishable/anon key is
 * meant for the browser; Row Level Security protects writes). Set them as
 * VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. When they are missing
 * the site keeps running on the built-in data in src/data.
 */
const env = import.meta.env as Record<string, string | undefined>;
const url = env["VITE_SUPABASE_URL"];
const key = env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? env["VITE_SUPABASE_ANON_KEY"];

export const isSupabaseConfigured = Boolean(url && key);

/** Email of the single admin account in Supabase Auth; the login maps "admin" to it. */
export const ADMIN_EMAIL = "alqasra.luxehome@gmail.com";
export const ADMIN_USERNAME = "admin";
export const MEDIA_BUCKET = "media";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    const isBrowser = typeof window !== "undefined";
    client = createClient(url!, key!, {
      auth: {
        persistSession: isBrowser,
        autoRefreshToken: isBrowser,
        detectSessionInUrl: false,
        storageKey: "alqasra-admin-auth",
      },
    });
  }
  return client;
}
