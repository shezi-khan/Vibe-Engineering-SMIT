import { createBrowserSupabaseClient } from "@/lib/supabase/client-config";

export function createClient() {
  return createBrowserSupabaseClient();
}