import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

interface MockSupabaseClient {
  auth: {
    getUser: () => Promise<{ data: { user: null }; error: null }>;
  };
  from: () => {
    select: () => Promise<{ data: unknown[]; error: null }>;
    insert: () => Promise<{ data: null; error: null }>;
    update: () => Promise<{ data: null; error: null }>;
    delete: () => Promise<{ data: null; error: null }>;
    order: () => Promise<{ data: unknown[]; error: null }>;
    eq: () => Promise<{ data: unknown[]; error: null }>;
    single: () => Promise<{ data: null; error: null }>;
    rpc: () => Promise<{ data: null; error: null }>;
  };
  rpc: () => Promise<{ data: null; error: null }>;
}

function getSupabaseConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return { supabaseUrl, supabaseAnonKey };
}

export async function createServerSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config) {
    // During build time, return a minimal mock client
    const mockClient: MockSupabaseClient = {
      auth: {
        getUser: async () => ({ data: { user: null }, error: null }),
      },
      from: () => ({
        select: async () => ({ data: [], error: null }),
        insert: async () => ({ data: null, error: null }),
        update: async () => ({ data: null, error: null }),
        delete: async () => ({ data: null, error: null }),
        order: async () => ({ data: [], error: null }),
        eq: async () => ({ data: [], error: null }),
        single: async () => ({ data: null, error: null }),
        rpc: async () => ({ data: null, error: null }),
      }),
      rpc: async () => ({ data: null, error: null }),
    };
    return mockClient as any;
  }

  const cookieStore = await cookies();

  return createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component; safe to ignore
        }
      },
    },
  });
}

export function serializeCookie(name: string, value: string, options?: CookieOptions): string {
  const parts = [`${name}=${value}`];
  if (options?.maxAge) parts.push(`Max-Age=${options.maxAge}`);
  if (options?.domain) parts.push(`Domain=${options.domain}`);
  if (options?.path) parts.push(`Path=${options.path}`);
  if (options?.secure) parts.push("Secure");
  if (options?.httpOnly) parts.push("HttpOnly");
  if (options?.sameSite) parts.push(`SameSite=${options.sameSite}`);
  return parts.join("; ");
}

export type SupabaseServerClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;