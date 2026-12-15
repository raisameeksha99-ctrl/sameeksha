import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import { env, isSupabaseConfigured } from '@/lib/env'

let cachedClient: SupabaseClient<Database> | null = null

/** Returns a lazily initialized, typed Supabase client when env vars are set. */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) {
    return null
  }
  if (!cachedClient) {
    cachedClient = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return cachedClient
}

/** Returns the Supabase client or throws a descriptive setup error. */
export function requireSupabaseClient(): SupabaseClient<Database> {
  const client = getSupabaseClient()
  if (!client) {
    throw new Error(
      'Supabase is not configured. Copy apps/job/.env.example to apps/job/.env.local and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    )
  }
  return client
}
