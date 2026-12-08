import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * PROJ-2: The first name lives in public.profiles (one row per account, created
 * automatically on sign-up). Row Level Security lets people read only their own row.
 */
export async function getOwnFirstName(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const { data, error } = await supabase.from('profiles').select('first_name').eq('id', userId).maybeSingle()
  if (error || !data) return null
  return data.first_name ?? null
}
