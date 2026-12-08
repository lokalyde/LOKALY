import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getPublicEnv, getServerEnv } from '@/lib/env'

/**
 * Supabase client with the SECRET key. Bypasses Row Level Security.
 *
 * Server-only: use it exclusively in Route Handlers, Server Actions or scripts,
 * and only for tasks that genuinely need full access (e.g. admin jobs).
 * Never import this file from a Client Component.
 */
export function createAdminClient() {
  const { supabaseUrl } = getPublicEnv()
  const { supabaseSecretKey } = getServerEnv()

  return createSupabaseClient(supabaseUrl, supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
