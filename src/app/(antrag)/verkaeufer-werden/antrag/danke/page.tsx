import { ThanksView } from '@/components/seller-application/status-views'
import { createClient } from '@/lib/supabase/server'

export default async function ApplicationThanksPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.mfa.listFactors()
  const hasMfa = Boolean(data?.totp.some((f) => f.status === 'verified'))
  return <ThanksView hasMfa={hasMfa} />
}
