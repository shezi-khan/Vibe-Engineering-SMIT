import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

function getSupabaseConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return { supabaseUrl, supabaseAnonKey };
}

export function createBrowserSupabaseClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const config = getSupabaseConfig();
  if (!config) {
    // During build time, return a mock client that throws on actual use
    return {
      auth: {
        signInWithPassword: async () => ({ error: new Error("Supabase not configured") }),
        signUp: async () => ({ error: new Error("Supabase not configured") }),
        signOut: async () => ({ error: new Error("Supabase not configured") }),
        getUser: async () => ({ data: { user: null }, error: new Error("Supabase not configured") }),
      },
    } as unknown as SupabaseClient;
  }

  cachedClient = createBrowserClient(config.supabaseUrl, config.supabaseAnonKey);
  return cachedClient;
}