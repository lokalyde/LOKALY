'use client'

import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/auth/password-input'
import { deleteAccount } from '@/lib/auth/actions'
import { GENERIC_ERROR } from '@shared/auth/errors'

interface DeleteAccountDialogProps {
  /** Accounts with a password confirm with it; Apple/Google-only accounts confirm by a recent sign-in. */
  hasPassword: boolean
  isAdmin: boolean
}

/** PROJ-2: "Konto löschen" – irreversible, therefore an extra confirmation step. */
export function DeleteAccountDialog({ hasPassword, isAdmin }: DeleteAccountDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [password, setPassword] = React.useState('')
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  if (isAdmin) {
    return (
      <p className="text-sm text-pebble">
        Admin-Konten können nicht selbst gelöscht werden. Lass dir zuerst die Admin-Rolle entziehen.
      </p>
    )
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault()
    if (hasPassword && !password) {
      setError('Bitte gib dein Passwort ein.')
      return
    }
    setPending(true)
    setError(null)
    try {
      const result = await deleteAccount({ password: hasPassword ? password : undefined })
      if (!result.ok) {
        setError(result.error)
        setPending(false)
        return
      }
      window.location.assign('/?konto=geloescht')
    } catch {
      setError(GENERIC_ERROR)
      setPending(false)
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink">
        Dein Konto und deine persönlichen Daten werden sofort gelöscht. Bei Händlern verschwindet auch der Laden.
        Bestelldaten bewahren wir ohne Verbindung zu deinem Konto nur so lange auf, wie es das Gesetz verlangt.
      </p>
      <AlertDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o) {
            setPassword('')
            setError(null)
          }
        }}
      >
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/5 hover:text-destructive">
            Konto löschen
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="rounded-lg">
          <form onSubmit={confirm} className="space-y-4">
            <AlertDialogHeader>
              <AlertDialogTitle>Konto wirklich löschen?</AlertDialogTitle>
              <AlertDialogDescription>Das kann nicht rückgängig gemacht werden.</AlertDialogDescription>
            </AlertDialogHeader>
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {hasPassword ? (
              <div className="space-y-2">
                <Label htmlFor="delete-password">Passwort zur Bestätigung</Label>
                <PasswordInput
                  id="delete-password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            ) : (
              <p className="text-sm text-pebble">
                Falls deine letzte Anmeldung länger zurückliegt, bitten wir dich zur Sicherheit, dich erneut anzumelden.
              </p>
            )}
            <AlertDialogFooter className="gap-2 sm:gap-0">
              <AlertDialogCancel type="button" disabled={pending}>
                Abbrechen
              </AlertDialogCancel>
              <Button type="submit" variant="destructive" disabled={pending}>
                {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
                Endgültig löschen
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
