import { getSupabaseClient } from '../services/supabaseClient'

const client = getSupabaseClient()

if (!client) {
  throw new Error(
    'Missing Supabase environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) must be set.'
  )
}

export const supabase = client
