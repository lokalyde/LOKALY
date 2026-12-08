import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getPublicEnv } from '@/lib/env'

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Acts on behalf of the signed-in visitor (session read from cookies) and is
 * therefore still limited by Row Level Security. Create one per request.
 */
export async function createClient() {
  const { supabaseUrl, supabasePublishableKey } = getPublicEnv()
  const cookieStore = await cookies()

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Session refresh is handled by the proxy/middleware added in PROJ-2.
        }
      },
    },
  })
}
