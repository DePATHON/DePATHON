import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let cachedClient: SupabaseClient | null = null

/**
 * Returns true only when both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
 * are configured. Never uses or exposes service-role keys.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    typeof supabaseUrl === 'string' &&
      supabaseUrl.trim().length > 0 &&
      typeof supabaseAnonKey === 'string' &&
      supabaseAnonKey.trim().length > 0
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
    cachedClient = createClient(supabaseUrl.trim(), supabaseAnonKey.trim())
  }
  return cachedClient
}
