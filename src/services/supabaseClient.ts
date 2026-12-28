import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

let cachedClient: SupabaseClient | null = null

/**
 * Returns true only when VITE_SUPABASE_URL and a publishable/anon key
 * are configured. Never uses or exposes service-role keys.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    typeof supabaseUrl === 'string' &&
      supabaseUrl.trim().length > 0 &&
      typeof supabaseKey === 'string' &&
      supabaseKey.trim().length > 0
  )
}

/**
 * Returns a singleton Supabase client when configured, or null in dev-mock mode.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl.trim(), supabaseKey.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return cachedClient
}
