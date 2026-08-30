import { createServerSupabaseClient } from "@/lib/supabase/config";

export async function createClient() {
  return createServerSupabaseClient();
}