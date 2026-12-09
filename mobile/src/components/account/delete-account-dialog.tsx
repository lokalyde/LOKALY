import { FunctionsHttpError } from '@supabase/supabase-js'
import { router } from 'expo-router'
import * as React from 'react'
import { View } from 'react-native'
import { bigInput } from '@/components/form/styles'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { GENERIC_ERROR, NETWORK_ERROR } from '@shared/auth/errors'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { offlineMessage } from '@/lib/network'

type DeleteResult = { ok: true } | { ok: false; error: string }

/**
 * PROJ-3: Calls the server function "delete-account" (built in /backend) – same rules
 * as the website: password or recent Apple/Google sign-in, admins cannot delete themselves.
 * Answer of the function: { ok: true } or { ok: false, error: "<German message>" }.
 */
async function requestDeletion(password: string | undefined): Promise<DeleteResult> {
  const { data, error } = await supabase.functions.invoke<DeleteResult>('delete-account', { body: { password } })
  if (error instanceof FunctionsHttpError) {
    const body = (await error.context.json().catch(() => null)) as DeleteResult | null
    return body && !body.ok && body.error ? body : { ok: false, error: GENERIC_ERROR }
  }
  if (error) return { ok: false, error: error.name === 'FunctionsFetchError' ? NETWORK_ERROR : GENERIC_ERROR }
  return data ?? { ok: false, error: GENERIC_ERROR }
}

export function DeleteAccountDialog({ hasPassword, isAdmin }: { hasPassword: boolean; isAdmin: boolean }) {
  const { signOut } = useAuth()
  const [open, setOpen] = React.useState(false)
  const [password, setPassword] = React.useState('')
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  if (isAdmin) {
    return <Text className="text-sm text-pebble">Admin-Konten können nicht selbst gelöscht werden. Lass dir zuerst die Admin-Rolle entziehen.</Text>
  }

  function close() {
    setOpen(false)
    setPassword('')
    setError(null)
  }

  async function confirm() {
    if (hasPassword && !password) {
      setError('Bitte gib dein Passwort ein.')
      return
    }
    const offline = offlineMessage()
    if (offline) return setError(offline)
    setPending(true)
    setError(null)
    const result = await requestDeletion(hasPassword ? password : undefined)
    if (!result.ok) {
      setError(result.error)
      setPending(false)
      return
    }
    close()
    await signOut()
    setPending(false)
    if (router.canDismiss()) router.dismissAll()
    router.replace('/konto?hinweis=geloescht')
  }

  return (
    <View className="gap-3">
      <Text className="text-sm text-ink">
        Dein Konto und deine persönlichen Daten werden sofort gelöscht. Bei Händlern verschwindet auch der Laden. Bestelldaten
        bewahren wir ohne Verbindung zu deinem Konto nur so lange auf, wie es das Gesetz verlangt.
      </Text>
      <AlertDialog open={open} onOpenChange={(o) => (o ? setOpen(true) : !pending && close())}>
        <Button variant="outline" className="self-start border-destructive" onPress={() => setOpen(true)}>
          <Text className="text-destructive">Konto löschen</Text>
        </Button>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konto wirklich löschen?</AlertDialogTitle>
            <AlertDialogDescription>Das kann nicht rückgängig gemacht werden.</AlertDialogDescription>
          </AlertDialogHeader>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {hasPassword ? (
            <View className="gap-1.5">
              <Label nativeID="delete-password">Passwort zur Bestätigung</Label>
              <Input
                aria-labelledby="delete-password"
                accessibilityLabel="Passwort zur Bestätigung"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                className={bigInput}
              />
            </View>
          ) : (
            <Text className="text-sm text-pebble">
              Falls deine letzte Anmeldung länger zurückliegt, bitten wir dich zur Sicherheit, dich erneut anzumelden.
            </Text>
          )}
          <AlertDialogFooter>
            <Button variant="outline" onPress={close} disabled={pending}>
              <Text>Abbrechen</Text>
            </Button>
            <Button variant="destructive" onPress={() => void confirm()} disabled={pending}>
              <Text>{pending ? 'Wird gelöscht …' : 'Endgültig löschen'}</Text>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  )
}
