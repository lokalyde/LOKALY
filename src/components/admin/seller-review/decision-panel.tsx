'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ApplicationStatus } from '@shared/seller-application/application'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  approveApplication,
  askQuestion,
  reinstateApproval,
  rejectApplication,
  revokeApproval,
} from '@/lib/seller-review/actions'
import { CHECKLIST, checklistComplete, TEXT_MAX, type ChecklistKey, type DecisionResult, type RejectionReason } from '@/lib/seller-review/review'

/**
 * PROJ-6: Decision column of an application: checklist, "Freigeben", "Rückfrage stellen",
 * "Ablehnen"; for approved sellers "Freigabe entziehen" / "Wieder freischalten".
 * Every decision sends the version the admin saw. If someone else was faster, the page
 * shows the new state and texts typed into a dialog stay where they are.
 */

type TextDialog = 'rueckfrage' | 'ablehnen' | 'entziehen'
type ConfirmDialog = 'freigeben' | 'freischalten'

interface DecisionPanelProps {
  id: string
  version: string
  status: ApplicationStatus
  businessName: string
  shopAccess: 'aktiv' | 'entzogen' | null
  ownApplication: boolean
  rejectionReasons: RejectionReason[]
}

const primary = 'h-12 w-full rounded-lg bg-tealy text-base font-semibold text-snow hover:bg-tealy/90'
const secondary = 'h-12 w-full rounded-lg bg-cloud text-base font-semibold text-ink hover:bg-linen'
const quiet = 'h-12 w-full rounded-lg border border-ink/80 bg-snow text-base font-semibold text-ink hover:bg-paper'

function Counter({ value }: { value: string }) {
  const over = value.length > TEXT_MAX
  return (
    <p className={over ? 'text-right text-xs font-medium text-destructive' : 'text-right text-xs text-pebble'} aria-live="polite">
      {value.length} / {TEXT_MAX}
    </p>
  )
}

export function DecisionPanel({ id, version, status, businessName, shopAccess, ownApplication, rejectionReasons }: DecisionPanelProps) {
  const router = useRouter()
  const [checked, setChecked] = React.useState<{ version: string; keys: Partial<Record<ChecklistKey, boolean>> }>({ version, keys: {} })
  const keys = checked.version === version ? checked.keys : {}
  const [textDialog, setTextDialog] = React.useState<TextDialog | null>(null)
  const [confirmDialog, setConfirmDialog] = React.useState<ConfirmDialog | null>(null)
  const [texts, setTexts] = React.useState<Record<TextDialog, string>>({ rueckfrage: '', ablehnen: '', entziehen: '' })
  const [reason, setReason] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [dialogError, setDialogError] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<DecisionResult | null>(null)

  const complete = checklistComplete(keys)
  const canDecide = status === 'in_pruefung'
  const canReject = status === 'in_pruefung' || status === 'rueckfrage'
  const approved = status === 'freigegeben'

  async function submit(action: () => Promise<DecisionResult>, onSuccess: () => void) {
    setBusy(true)
    setDialogError(null)
    try {
      const outcome = await action()
      if (outcome.ok) {
        onSuccess()
        setResult(outcome)
      } else if (outcome.code === 'invalid' || outcome.code === 'failed') {
        setDialogError(outcome.message)
      } else if (textDialog || confirmDialog) {
        // Someone else changed the application (or it is gone): the dialog says so, the typed text stays.
        setDialogError(outcome.message)
      } else {
        setResult(outcome)
      }
      router.refresh()
    } catch {
      setDialogError('Keine Verbindung. Bitte versuch es noch einmal – deine Eingaben bleiben erhalten.')
    } finally {
      setBusy(false)
    }
  }

  function closeText() {
    setTextDialog(null)
    setDialogError(null)
  }

  function sendText() {
    if (!textDialog) return
    const text = texts[textDialog].trim()
    if (!text) return setDialogError('Bitte schreib einen Text.')
    if (text.length > TEXT_MAX) return setDialogError(`Höchstens ${TEXT_MAX} Zeichen.`)
    const clear = () => {
      setTexts((t) => ({ ...t, [textDialog]: '' }))
      if (textDialog === 'ablehnen') setReason('')
      setTextDialog(null)
    }
    if (textDialog === 'rueckfrage') return submit(() => askQuestion({ id, version, text }), clear)
    if (textDialog === 'entziehen') return submit(() => revokeApproval({ id, version, text }), clear)
    if (!reason) return setDialogError('Bitte wähle einen Grund aus.')
    return submit(() => rejectApplication({ id, version, reason, text }), clear)
  }

  function confirm() {
    if (confirmDialog === 'freigeben') {
      const list = CHECKLIST.filter((c) => keys[c.key]).map((c) => c.key)
      return submit(() => approveApplication({ id, version, checklist: list }), () => {
        setConfirmDialog(null)
        setChecked({ version, keys: {} })
      })
    }
    return submit(() => reinstateApproval({ id, version }), () => setConfirmDialog(null))
  }

  const dialogCopy: Record<TextDialog, { title: string; description: string; label: string; action: string }> = {
    rueckfrage: {
      title: 'Rückfrage stellen',
      description: 'Die Verkäufer:in sieht deinen Text im Antrag und bekommt eine Mail. Danach kann sie ihre Angaben ergänzen und erneut absenden.',
      label: 'Deine Rückfrage',
      action: 'Rückfrage senden',
    },
    ablehnen: {
      title: 'Antrag ablehnen',
      description: 'Die Verkäufer:in sieht deinen persönlichen Text im Antrag und bekommt eine Mail. Der Gewerbenachweis wird nach 30 Tagen gelöscht.',
      label: 'Persönlicher Text',
      action: 'Ablehnen',
    },
    entziehen: {
      title: 'Freigabe entziehen',
      description: 'Das Konto verliert die Händler-Rolle und der Laden ist sofort nur noch für LOKALY sichtbar. Bestellungen bleiben erhalten. Die Verkäufer:in bekommt eine Mail mit deiner Begründung.',
      label: 'Begründung',
      action: 'Freigabe entziehen',
    },
  }

  return (
    <div className="space-y-5">
      {result && (
        <Alert
          variant={result.ok ? 'default' : 'destructive'}
          className={result.ok ? 'rounded-xl border-tealy/30 bg-tealy/5 motion-safe:animate-fade-in' : 'rounded-xl motion-safe:animate-fade-in'}
          role="status"
        >
          {result.ok ? <CircleCheck className="h-4 w-4 text-tealy" aria-hidden="true" /> : <CircleAlert className="h-4 w-4" aria-hidden="true" />}
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      )}

      {ownApplication && (
        <p className="flex gap-2 rounded-xl bg-paper p-3 text-sm text-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Das ist dein eigener Antrag. Das Protokoll vermerkt deine Entscheidung als „eigener Antrag“.
        </p>
      )}

      {canDecide && (
        <fieldset className="space-y-3">
          <legend className="mb-3 text-base font-semibold text-ink">Prüfliste</legend>
          {CHECKLIST.map((c) => (
            <div key={c.key} className="flex gap-3">
              <Checkbox
                id={`pruefpunkt-${c.key}`}
                checked={Boolean(keys[c.key])}
                onCheckedChange={(v) => setChecked({ version, keys: { ...keys, [c.key]: v === true } })}
                className="mt-0.5 h-5 w-5 rounded-[5px]"
              />
              <Label htmlFor={`pruefpunkt-${c.key}`} className="cursor-pointer space-y-0.5 leading-snug">
                <span className="block text-[15px] font-medium text-ink">{c.title}</span>
                <span className="block text-sm font-normal text-pebble">{c.hint}</span>
              </Label>
            </div>
          ))}
        </fieldset>
      )}

      {canDecide && (
        <div className="space-y-2">
          <Button type="button" className={primary} disabled={!complete || busy} onClick={() => setConfirmDialog('freigeben')} aria-describedby="freigeben-hinweis">
            Freigeben
          </Button>
          {!complete && (
            <p id="freigeben-hinweis" className="text-sm text-pebble">
              Freigeben geht erst, wenn alle vier Punkte der Prüfliste abgehakt sind.
            </p>
          )}
          <Button type="button" className={secondary} disabled={busy} onClick={() => setTextDialog('rueckfrage')}>
            Rückfrage stellen
          </Button>
        </div>
      )}

      {canReject && (
        <Button type="button" className={quiet} disabled={busy} onClick={() => setTextDialog('ablehnen')}>
          Ablehnen
        </Button>
      )}

      {status === 'rueckfrage' && (
        <p className="text-sm text-pebble">Wir warten auf die Antwort der Verkäufer:in. Du kannst den Antrag jederzeit ablehnen.</p>
      )}
      {status === 'entwurf' && <p className="text-sm text-pebble">Dieser Antrag ist noch ein Entwurf. Entscheiden kannst du erst, wenn er abgesendet ist.</p>}
      {(status === 'abgelehnt' || status === 'zurueckgezogen') && (
        <p className="text-sm text-pebble">Dieser Antrag ist abgeschlossen. Stellt die Person einen neuen Antrag, erscheint er unter „Zu prüfen“.</p>
      )}

      {approved && shopAccess !== 'entzogen' && (
        <div className="space-y-2">
          <p className="text-sm text-pebble">Freigegeben. Der Laden ist für die Verkäufer:in im Shop-Editor sichtbar.</p>
          <Button type="button" className={quiet} disabled={busy} onClick={() => setTextDialog('entziehen')}>
            Freigabe entziehen
          </Button>
        </div>
      )}
      {approved && shopAccess === 'entzogen' && (
        <div className="space-y-2">
          <p className="text-sm text-ink">Die Freigabe ist entzogen. Der Laden ist nur für LOKALY sichtbar.</p>
          <Button type="button" className={primary} disabled={busy} onClick={() => setConfirmDialog('freischalten')}>
            Wieder freischalten
          </Button>
        </div>
      )}

      {/* Text dialogs stay mounted, so typed text survives a refresh after a conflict. */}
      <Dialog open={textDialog !== null} onOpenChange={(open) => !open && !busy && closeText()}>
        <DialogContent className="max-w-lg rounded-2xl">
          {textDialog && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendText()
              }}
              className="space-y-4"
            >
              <DialogHeader>
                <DialogTitle className="font-medium">{dialogCopy[textDialog].title}</DialogTitle>
                <DialogDescription>{dialogCopy[textDialog].description}</DialogDescription>
              </DialogHeader>
              {textDialog === 'ablehnen' && (
                <div className="space-y-2">
                  <Label htmlFor="ablehnungsgrund">Grund</Label>
                  <Select value={reason} onValueChange={setReason}>
                    <SelectTrigger id="ablehnungsgrund" className="h-12 rounded-lg">
                      <SelectValue placeholder="Grund auswählen" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {rejectionReasons.map((r) => (
                        <SelectItem key={r.slug} value={r.slug}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="entscheidung-text">{dialogCopy[textDialog].label}</Label>
                <Textarea
                  id="entscheidung-text"
                  value={texts[textDialog]}
                  onChange={(e) => setTexts((t) => ({ ...t, [textDialog]: e.target.value }))}
                  rows={6}
                  className="rounded-lg text-[15px]"
                  aria-invalid={texts[textDialog].length > TEXT_MAX}
                />
                <Counter value={texts[textDialog]} />
              </div>
              {dialogError && (
                <p className="text-sm font-medium text-destructive motion-safe:animate-fade-in" role="alert">
                  {dialogError}
                </p>
              )}
              <DialogFooter className="gap-2 sm:gap-2">
                <Button type="button" variant="ghost" className="h-11 rounded-lg font-semibold underline underline-offset-4" onClick={closeText} disabled={busy}>
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  disabled={busy}
                  className={
                    textDialog === 'rueckfrage'
                      ? 'h-11 rounded-lg bg-tealy px-6 font-semibold text-snow hover:bg-tealy/90'
                      : 'h-11 rounded-lg bg-ink px-6 font-semibold text-snow hover:bg-ink/90'
                  }
                >
                  {busy ? <LoadingDots /> : dialogCopy[textDialog].action}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDialog !== null} onOpenChange={(open) => !open && !busy && (setConfirmDialog(null), setDialogError(null))}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-medium">
              {confirmDialog === 'freigeben' ? `„${businessName}“ freigeben?` : `„${businessName}“ wieder freischalten?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog === 'freigeben'
                ? 'Das Konto wird Händler-Konto, aus dem Antrag entsteht ein noch nicht öffentlicher Laden-Entwurf und die Verkäufer:in bekommt eine Willkommens-Mail.'
                : 'Das Konto bekommt die Händler-Rolle zurück, der Laden ist wieder im vorherigen Zustand und die Verkäufer:in bekommt eine Mail.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {dialogError && (
            <p className="text-sm font-medium text-destructive" role="alert">
              {dialogError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy} className="rounded-lg">
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(e) => {
                e.preventDefault()
                confirm()
              }}
              className="rounded-lg bg-tealy font-semibold text-snow hover:bg-tealy/90"
            >
              {busy ? <LoadingDots /> : confirmDialog === 'freigeben' ? 'Freigeben' : 'Wieder freischalten'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
