import { createBrowserClient } from '@supabase/ssr'
import { getPublicEnv } from '@/lib/env'

/**
 * Supabase client for Client Components (runs in the browser).
 * Uses only the publishable key — all access is limited by Row Level Security.
 */
export function createClient() {
  const { supabaseUrl, supabasePublishableKey } = getPublicEnv()
  return createBrowserClient(supabaseUrl, supabasePublishableKey)
}
