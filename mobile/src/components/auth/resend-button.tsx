import * as React from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { websiteCallback } from '@/lib/sign-in-steps'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

const COOLDOWN_SECONDS = 60

/** PROJ-3: Sends the confirmation e-mail again, with a 60-second pause (as on the website). */
export function ResendButton({ email, returnTo }: { email: string; returnTo?: string }) {
  const [sending, setSending] = React.useState(false)
  const [message, setMessage] = React.useState<string | null>(null)
  const [cooldown, setCooldown] = React.useState(0)

  React.useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function resend() {
    const offline = offlineMessage()
    if (offline) return setMessage(offline)
    setSending(true)
    setMessage(null)
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: websiteCallback(returnTo) } })
    setSending(false)
    setMessage(error ? authErrorMessage(error) : 'Wir haben dir die E-Mail erneut geschickt.')
    setCooldown(COOLDOWN_SECONDS)
  }

  return (
    <View className="gap-2">
      <Button variant="outline" onPress={() => void resend()} disabled={sending || cooldown > 0} className="self-start">
        <Text>{cooldown > 0 ? `Erneut senden (in ${cooldown} s)` : 'Bestätigungs-E-Mail erneut senden'}</Text>
      </Button>
      {message && (
        <Text accessibilityLiveRegion="polite" className="text-xs text-pebble">
          {message}
        </Text>
      )}
    </View>
  )
}
