import { zodResolver } from '@hookform/resolvers/zod'
import * as Clipboard from 'expo-clipboard'
import * as Linking from 'expo-linking'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { CodeField } from '@/components/form/code-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type Values = { code: string }
type Enrollment = { factorId: string; qrSvg: string | null; secret: string; uri: string }

/** Supabase delivers the QR code as an SVG data URL. */
function svgFromDataUrl(dataUrl: string): string | null {
  const match = /^data:image\/svg\+xml;[^,]*,(.*)$/s.exec(dataUrl)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

/**
 * PROJ-3: Set up two-factor sign-in with an authenticator app – like the website.
 * On the phone itself a QR code cannot be scanned, so the app also offers
 * "In Authenticator-App öffnen" and copying the key.
 */
export function MfaSetup({ onDone, startLabel = 'Zwei-Faktor-Anmeldung einrichten' }: { onDone: () => void; startLabel?: string }) {
  const [enrollment, setEnrollment] = React.useState<Enrollment | null>(null)
  const [starting, setStarting] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  async function start() {
    const offline = offlineMessage()
    if (offline) return setError(offline)
    setStarting(true)
    setError(null)
    // Remove half-finished earlier attempts first (they would block a new one).
    const { data: existing } = await supabase.auth.mfa.listFactors()
    for (const f of existing?.all ?? []) {
      if (f.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: f.id })
    }
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator-App' })
    setStarting(false)
    if (error || !data) {
      setError(authErrorMessage(error))
      return
    }
    setEnrollment({ factorId: data.id, qrSvg: svgFromDataUrl(data.totp.qr_code), secret: data.totp.secret, uri: data.totp.uri })
  }

  async function verify({ code }: Values) {
    if (!enrollment) return
    setError(null)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enrollment.factorId, code })
    if (error) {
      setError(authErrorMessage(error))
      form.reset({ code: '' })
      return
    }
    onDone()
  }

  if (!enrollment) {
    return (
      <View className="gap-3">
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Button variant="outline" onPress={() => void start()} disabled={starting} className="self-start">
          <Text>{starting ? 'Einen Moment …' : startLabel}</Text>
        </Button>
      </View>
    )
  }

  return (
    <View className="gap-5">
      <View className="gap-1">
        <Text className="text-sm text-ink">1. Öffne eine Authenticator-App (z. B. Google Authenticator, Microsoft Authenticator oder die Passwörter-App am iPhone).</Text>
        <Text className="text-sm text-ink">2. Tippe auf „In Authenticator-App öffnen“, scanne den QR-Code von einem anderen Gerät oder gib den Schlüssel von Hand ein.</Text>
        <Text className="text-sm text-ink">3. Gib den 6-stelligen Code aus der App unten ein.</Text>
      </View>
      <Button variant="outline" onPress={() => void Linking.openURL(enrollment.uri).catch(() => undefined)} className="self-start">
        <Text>In Authenticator-App öffnen</Text>
      </Button>
      <View className="flex-row items-center gap-4">
        {enrollment.qrSvg && (
          <View
            accessible
            accessibilityLabel="QR-Code zum Einrichten der Authenticator-App"
            className="rounded-sm border border-linen bg-snow p-2"
          >
            <SvgXml xml={enrollment.qrSvg} width={136} height={136} />
          </View>
        )}
        <View className="flex-1 gap-1">
          <Text className="text-xs text-pebble">Schlüssel zum Eintippen:</Text>
          <Text selectable className="rounded-sm bg-paper px-2 py-1 text-xs text-ink">
            {enrollment.secret}
          </Text>
          <Button
            variant="ghost"
            size="sm"
            className="self-start px-0"
            onPress={() => {
              void Clipboard.setStringAsync(enrollment.secret)
              setCopied(true)
            }}
          >
            <Text className="text-ink underline">{copied ? 'Kopiert' : 'Schlüssel kopieren'}</Text>
          </Button>
        </View>
      </View>
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <CodeField control={form.control} name="code" autoFocus={false} />
      <Button variant="brand" size="form" onPress={() => void form.handleSubmit(verify)()} disabled={form.formState.isSubmitting}>
        <Text>{form.formState.isSubmitting ? 'Wird geprüft …' : 'Code bestätigen'}</Text>
      </Button>
    </View>
  )
}
