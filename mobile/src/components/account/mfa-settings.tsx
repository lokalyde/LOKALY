import { zodResolver } from '@hookform/resolvers/zod'
import { ShieldCheck } from 'lucide-react-native'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import { MfaSetup } from '@/components/auth/mfa-setup'
import { CodeField } from '@/components/form/code-field'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { authErrorMessage } from '@shared/auth/errors'
import { totpCodeSchema } from '@shared/auth/schemas'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

interface MfaSettingsProps {
  factorId: string | null
  isAdmin: boolean
  onChanged: () => Promise<void>
}

/** PROJ-3: Turn two-factor sign-in on (everyone) or off (not admins; needs a current code). */
export function MfaSettings({ factorId, isAdmin, onChanged }: MfaSettingsProps) {
  const [justEnabled, setJustEnabled] = React.useState(false)

  if (!factorId) {
    return (
      <View className="gap-3">
        <Text className="text-sm text-ink">
          Schütze dein Konto zusätzlich: Nach dem Passwort fragen wir einen Code aus einer Authenticator-App ab. Empfohlen für
          Händler.
        </Text>
        <MfaSetup
          onDone={async () => {
            setJustEnabled(true)
            await onChanged()
          }}
        />
      </View>
    )
  }

  return (
    <View className="gap-3">
      {justEnabled ? (
        <ErrorAlert tone="info">
          Zwei-Faktor-Anmeldung ist aktiv. Ab der nächsten Anmeldung fragen wir nach dem Passwort zusätzlich den Code aus deiner
          App.
        </ErrorAlert>
      ) : (
        <View className="flex-row items-center gap-2">
          <Icon as={ShieldCheck} size={16} className="text-tealy" />
          <Text className="text-sm font-medium text-ink">Zwei-Faktor-Anmeldung</Text>
          <View className="rounded-full bg-paper px-2.5 py-0.5">
            <Text className="text-xs font-medium text-ink">aktiv</Text>
          </View>
        </View>
      )}
      {isAdmin ? (
        <Text className="text-xs text-pebble">Für Admin-Konten ist die Zwei-Faktor-Anmeldung Pflicht und kann nicht ausgeschaltet werden.</Text>
      ) : (
        <DisableMfaDialog factorId={factorId} onDone={onChanged} />
      )}
    </View>
  )
}

function DisableMfaDialog({ factorId, onDone }: { factorId: string; onDone: () => Promise<void> }) {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const form = useForm<{ code: string }>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: '' } })

  function close() {
    setOpen(false)
    setError(null)
    form.reset({ code: '' })
  }

  const submit = form.handleSubmit(async ({ code }) => {
    setError(null)
    const offline = offlineMessage()
    if (offline) return setError(offline)
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
    if (verifyError) {
      setError(authErrorMessage(verifyError))
      form.reset({ code: '' })
      return
    }
    const { error } = await supabase.auth.mfa.unenroll({ factorId })
    if (error) {
      setError(authErrorMessage(error))
      return
    }
    close()
    await onDone()
  })

  return (
    <AlertDialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <Button variant="outline" className="self-start" onPress={() => setOpen(true)}>
        <Text>Ausschalten</Text>
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Zwei-Faktor-Anmeldung ausschalten?</AlertDialogTitle>
          <AlertDialogDescription>
            Dein Konto ist dann nur noch durch das Passwort geschützt. Zur Bestätigung gib bitte den aktuellen Code ein.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <CodeField control={form.control} name="code" />
        <AlertDialogFooter>
          <Button variant="outline" onPress={close}>
            <Text>Abbrechen</Text>
          </Button>
          <Button variant="destructive" onPress={() => void submit()} disabled={form.formState.isSubmitting}>
            <Text>{form.formState.isSubmitting ? 'Einen Moment …' : 'Ausschalten'}</Text>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
