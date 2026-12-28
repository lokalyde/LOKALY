'use client'

import * as React from 'react'
import { loadConnectAndInitialize, type StripeConnectInstance } from '@stripe/connect-js'
import {
  ConnectAccountManagement,
  ConnectAccountOnboarding,
  ConnectComponentsProvider,
  ConnectNotificationBanner,
  ConnectPayouts,
} from '@stripe/react-connect-js'
import { CircleAlert, CircleCheck, Clock, IdCard, Landmark, Building2, RefreshCw } from 'lucide-react'
import {
  fetchPayoutSession,
  fetchPayoutStatus,
  fetchPayoutViewSession,
  FIRST_PAYOUT_HINT,
  formatDeadline,
  PAYOUT_NEEDS,
  PAYOUT_STATUS_LABELS,
  payoutsErrorMessage,
  PAYOUTS_UNAVAILABLE,
  payoutStatus,
  payoutStatusText,
  requirementLabels,
  STRIPE_APPEARANCE_VARIABLES,
  STRIPE_LOCALE,
  STRIPE_UNREACHABLE,
  type PayoutAccount,
  type PayoutStatus,
} from '@shared/shop-editor/payouts'
import { formatEuro } from '@shared/shop-editor/shipping'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getStripePublishableKey } from '@/lib/env'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'
import { DoneBar, SectionFrame } from './section-frame'

/**
 * PROJ-9: "Auszahlungen". The set-up, balance, payouts, payout rhythm and bank account run
 * in Stripe's embedded forms (Connect embedded components); LOKALY only shows the status
 * Stripe reports. Bank and ID data never pass through LOKALY.
 */

const NEED_ICONS = [IdCard, Building2, Landmark]

type Mode = 'overview' | 'onboarding'

/** `framed={false}`: only the content, for the tab "Auszahlungen" in the account settings (PROJ-53). */
export function PayoutsSection({ framed = true }: { framed?: boolean } = {}) {
  const { shop, apply, locked } = useEditor()
  const payouts = shop.payouts
  const status = payoutStatus(payouts)
  const published = shop.visibility === 'veroeffentlicht'
  const publishableKey = getStripePublishableKey()

  const [checking, setChecking] = React.useState(true)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [mode, setMode] = React.useState<Mode>('overview')

  // Keep the latest shop for the callbacks below (the editor state changes after each answer).
  const shopRef = React.useRef(shop)
  React.useEffect(() => {
    shopRef.current = shop
  }, [shop])

  const refresh = React.useCallback(async () => {
    setChecking(true)
    const answer = await fetchPayoutStatus(createClient())
    setChecking(false)
    if (!answer.ok) {
      if (answer.error === 'gesperrt') apply({ ok: false, code: 'gesperrt', message: payoutsErrorMessage('gesperrt') })
      setProblem(payoutsErrorMessage(answer.error))
      return
    }
    setProblem(null)
    apply({ ok: true, shop: { ...shopRef.current, payouts: answer.value } })
  }, [apply])

  // The status is fetched fresh once when the section opens (in case a Stripe message got lost).
  React.useEffect(() => {
    void refresh()
  }, [refresh])

  const blocked = locked || !publishableKey
  const showMoney = payouts.detailsSubmitted && (status === 'eingerichtet' || status === 'braucht_etwas' || status === 'auszahlungen_pausiert')
  const needsMore = status === 'braucht_etwas' || status === 'gestoppt' || status === 'auszahlungen_pausiert'

  const content = (
      <div className="space-y-8">
        {!publishableKey && (
          <Alert role="alert" className="border-linen">
            <AlertDescription>{PAYOUTS_UNAVAILABLE}</AlertDescription>
          </Alert>
        )}
        {problem && (
          <Alert role="alert" variant="destructive" className="motion-safe:animate-fade-in">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>{problem}</span>
              {!locked && (
                <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} disabled={checking} className="rounded-lg border-ink text-ink">
                  <RefreshCw className="mr-1.5 h-4 w-4" aria-hidden="true" /> Erneut versuchen
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

        {mode === 'onboarding' && publishableKey ? (
          <StripeForms publishableKey={publishableKey} onError={setProblem}>
            <div className="space-y-4">
              <p className="text-sm text-pebble">
                Das Formular kommt von Stripe. Du kannst jederzeit aufhören, deine Angaben bleiben gespeichert und du machst später an derselben Stelle weiter.
              </p>
              <div className="min-h-[420px]">
                <ConnectAccountOnboarding
                  onExit={() => {
                    setMode('overview')
                    void refresh()
                  }}
                  collectionOptions={{ fields: 'eventually_due', futureRequirements: 'include' }}
                  onLoadError={() => setProblem(STRIPE_UNREACHABLE)}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setMode('overview')
                  void refresh()
                }}
                className="px-2 text-base font-semibold text-ink underline underline-offset-4"
              >
                Später weitermachen
              </Button>
            </div>
          </StripeForms>
        ) : (
          <>
            <StatusPanel payouts={payouts} status={status} published={published} checking={checking} />

            {status === 'fehlt' && (
              <div className="space-y-6">
                <NeedsList />
                <div className="space-y-2">
                  <SpotlightButton
                    type="button"
                    disabled={blocked || checking || Boolean(problem)}
                    onClick={() => setMode('onboarding')}
                    className="h-12 min-w-[240px] rounded-lg px-6 text-base font-semibold"
                  >
                    {checking ? <LoadingDots label="Status wird geprüft" /> : payouts.hasAccount ? 'Einrichtung fortsetzen' : 'Auszahlungen einrichten'}
                  </SpotlightButton>
                  <p className="text-sm text-pebble">Dauert meist 5 bis 10 Minuten. Stripe prüft deine Angaben, LOKALY speichert keine Bank- oder Ausweisdaten.</p>
                </div>
              </div>
            )}

            {needsMore && (
              <div className="space-y-4">
                {publishableKey && (
                  <StripeForms publishableKey={publishableKey} onError={setProblem}>
                    <ConnectNotificationBanner collectionOptions={{ fields: 'eventually_due', futureRequirements: 'include' }} />
                  </StripeForms>
                )}
                <Button
                  type="button"
                  disabled={blocked || Boolean(problem)}
                  onClick={() => setMode('onboarding')}
                  className="h-12 rounded-lg bg-ink px-6 text-base font-semibold text-snow hover:bg-ink/90"
                >
                  Fehlende Angaben nachreichen
                </Button>
              </div>
            )}

            {showMoney && publishableKey && (
              <StripeForms publishableKey={publishableKey} onError={setProblem}>
                <section aria-labelledby="balance-title" className="space-y-4">
                  <h2 id="balance-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">
                    Guthaben und Auszahlungen
                  </h2>
                  <div className="flex items-start gap-3 rounded-xl bg-paper p-5">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-base text-ink">
                        Wartet auf Versand oder Abholung: <span className="font-semibold">{formatEuro(payouts.heldCents)}</span>
                      </p>
                      <p className="text-sm text-pebble">
                        Geld aus Bestellungen geben wir frei, sobald sie versendet oder abgeholt sind. Danach kommt es mit der nächsten Auszahlung.
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-pebble">
                    Unten siehst du, was unterwegs zu dir ist und was als Nächstes ausgezahlt wird. Dort änderst du auch deinen Auszahlungsrhythmus (Standard: täglich)
                    und dein Bankkonto. Für Änderungen am Bankkonto bestätigt Stripe zuerst mit einem Code, dass du es bist. {FIRST_PAYOUT_HINT}
                  </p>
                  <div className="min-h-[240px]">
                    <ConnectPayouts onLoadError={() => setProblem(STRIPE_UNREACHABLE)} />
                  </div>
                </section>
                <section aria-labelledby="company-title" className="space-y-4 border-t border-linen pt-8">
                  <h2 id="company-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">
                    Firmendaten bei Stripe
                  </h2>
                  <p className="text-sm text-pebble">Firmenadresse, vertretungsberechtigte Person und weitere Angaben, die Stripe zu deinem Unternehmen hat.</p>
                  <ConnectAccountManagement
                    collectionOptions={{ fields: 'eventually_due', futureRequirements: 'include' }}
                    onLoadError={() => setProblem(STRIPE_UNREACHABLE)}
                  />
                </section>
              </StripeForms>
            )}
          </>
        )}
      </div>
  )
  if (!framed) return content
  return (
    <SectionFrame section="auszahlungen" footer={<DoneBar note="Deine Angaben gehen direkt an Stripe." />}>
      {content}
    </SectionFrame>
  )
}

// --- Locked shop: look only (BUG-1, 2026-12-28) -------------------------------------------

/**
 * For a locked shop (access withdrawn, with or without the seller role): the earned money
 * stays visible, Stripe keeps paying it out. Nothing can be set up or changed here; the
 * server function only hands out a key for the payouts overview ("view").
 */
export function LockedPayouts() {
  const publishableKey = getStripePublishableKey()
  const [problem, setProblem] = React.useState<string | null>(null)
  const [hasAccount, setHasAccount] = React.useState(true)
  React.useEffect(() => {
    // Without a Stripe account there is nothing to show (the server answers "kein-konto").
    let active = true
    void fetchPayoutViewSession(createClient()).then((answer) => {
      if (active && !answer.ok && answer.error === 'kein-konto') setHasAccount(false)
    })
    return () => {
      active = false
    }
  }, [])
  return (
    <div className="space-y-8">
      <Alert role="status" className="border-linen">
        <AlertDescription className="text-base text-ink">Dein Laden ist gesperrt. Dein Guthaben zahlt Stripe trotzdem wie gewohnt aus. Bei Fragen schreib uns.</AlertDescription>
      </Alert>
      {problem && (
        <Alert role="alert" variant="destructive" className="motion-safe:animate-fade-in">
          <AlertDescription>{problem}</AlertDescription>
        </Alert>
      )}
      {hasAccount && publishableKey && (
        <StripeForms publishableKey={publishableKey} onError={setProblem} viewOnly>
          <section aria-labelledby="balance-title" className="space-y-4">
            <h2 id="balance-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">
              Guthaben und Auszahlungen
            </h2>
            <p className="text-sm text-pebble">Hier siehst du dein Guthaben und deine Auszahlungen. Ändern kannst du gerade nichts.</p>
            <div className="min-h-[240px]">
              <ConnectPayouts onLoadError={() => setProblem(STRIPE_UNREACHABLE)} />
            </div>
          </section>
        </StripeForms>
      )}
    </div>
  )
}

// --- Status -------------------------------------------------------------------------------

const BADGE_TONE: Record<PayoutStatus, string> = {
  fehlt: 'bg-cloud text-ink hover:bg-cloud',
  in_pruefung: 'bg-cloud text-ink hover:bg-cloud',
  eingerichtet: 'bg-tealy text-snow hover:bg-tealy',
  braucht_etwas: 'bg-destructive/10 text-destructive hover:bg-destructive/10',
  auszahlungen_pausiert: 'bg-destructive/10 text-destructive hover:bg-destructive/10',
  gestoppt: 'bg-destructive/10 text-destructive hover:bg-destructive/10',
  abgelehnt: 'bg-destructive/10 text-destructive hover:bg-destructive/10',
}

function StatusIcon({ status }: { status: PayoutStatus }) {
  const props = { className: 'h-5 w-5 shrink-0', strokeWidth: 1.75, 'aria-hidden': true as const }
  if (status === 'eingerichtet') return <CircleCheck {...props} className={cn(props.className, 'text-tealy')} />
  if (status === 'in_pruefung') return <Clock {...props} className={cn(props.className, 'text-ink')} />
  if (status === 'fehlt') return <CircleAlert {...props} className={cn(props.className, 'text-ink')} />
  return <CircleAlert {...props} className={cn(props.className, 'text-destructive')} />
}

function StatusPanel({ payouts, status, published, checking }: { payouts: PayoutAccount; status: PayoutStatus; published: boolean; checking: boolean }) {
  const labels = requirementLabels(payouts.requirements)
  const showRequirements = labels.length > 0 && status !== 'fehlt' && status !== 'abgelehnt'
  return (
    <section aria-labelledby="payout-status" aria-busy={checking} className="space-y-4 rounded-xl border border-linen p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <StatusIcon status={status} />
        <h2 id="payout-status" className="text-base font-semibold text-ink">
          Status
        </h2>
        <Badge variant="secondary" className={cn('rounded-full px-3 py-1 text-[13px] font-semibold', BADGE_TONE[status])}>
          {PAYOUT_STATUS_LABELS[status]}
        </Badge>
        {checking && <Skeleton className="h-4 w-24" aria-label="Status wird bei Stripe geprüft" />}
      </div>
      <p className="text-base leading-normal text-ink">{payoutStatusText(status, published)}</p>
      {showRequirements && (
        <div className="space-y-2 rounded-lg bg-paper p-4">
          <p className="text-sm font-semibold text-ink">
            Stripe braucht{payouts.deadline ? ` bis ${formatDeadline(payouts.deadline)}` : ''}:
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
            {labels.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function NeedsList() {
  return (
    <section aria-labelledby="needs-title" className="space-y-4">
      <h2 id="needs-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">
        Das brauchst du
      </h2>
      <ul className="space-y-4">
        {PAYOUT_NEEDS.map((need, i) => {
          const Icon = NEED_ICONS[i]
          return (
            <li key={need.title} className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper">
                <Icon className="h-5 w-5 text-ink" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="pt-0.5">
                <span className="block text-base font-semibold text-ink">{need.title}</span>
                <span className="block text-sm text-pebble">{need.text}</span>
              </span>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-pebble">
        Deinen Ladennamen und deine E-Mail-Adresse haben wir schon eingetragen. Stripe ist unser Zahlungspartner und prüft die Angaben, wie es das Gesetz für
        Zahlungen verlangt.
      </p>
    </section>
  )
}

// --- Stripe's embedded forms -----------------------------------------------------------------

/**
 * One Stripe connection per page. Each new form asks the server function for a fresh,
 * short-lived key that only works for this shop's Stripe account.
 */
function StripeForms({
  publishableKey,
  onError,
  viewOnly = false,
  children,
}: {
  publishableKey: string
  onError: (message: string) => void
  /** Payouts overview only, nothing to change (locked shops, BUG-1) */
  viewOnly?: boolean
  children: React.ReactNode
}) {
  React.useEffect(() => {
    reportError = onError
  }, [onError])
  // Stripe's forms only exist in the browser: on the server (first render) nothing is drawn.
  const [instance, setInstance] = React.useState<StripeConnectInstance | null>(null)
  React.useEffect(() => setInstance(connectInstance(publishableKey, viewOnly)), [publishableKey, viewOnly])
  if (!instance) return null
  return <ConnectComponentsProvider connectInstance={instance}>{children}</ConnectComponentsProvider>
}

// One connection for the full forms, one for looking only (each asks for its own kind of key).
const shared: { full: StripeConnectInstance | null; view: StripeConnectInstance | null } = { full: null, view: null }
let reportError: (message: string) => void = () => {}

function connectInstance(publishableKey: string, viewOnly: boolean): StripeConnectInstance {
  const kind = viewOnly ? 'view' : 'full'
  const existing = shared[kind]
  if (existing) return existing
  const origin = window.location.origin
  const instance = loadConnectAndInitialize({
    publishableKey,
    locale: STRIPE_LOCALE,
    fetchClientSecret: async () => {
      const client = createClient()
      const answer = viewOnly ? await fetchPayoutViewSession(client) : await fetchPayoutSession(client)
      if (!answer.ok) {
        reportError(payoutsErrorMessage(answer.error))
        throw new Error(answer.error)
      }
      return answer.value
    },
    fonts: [
      { family: 'Lokaly Sans', src: `url(${origin}/fonts/LokalySans-Regular.woff)`, weight: '400' },
      { family: 'Lokaly Sans', src: `url(${origin}/fonts/LokalySans-SemiBold.woff)`, weight: '600' },
    ],
    appearance: {
      overlays: 'dialog',
      variables: { ...STRIPE_APPEARANCE_VARIABLES, fontFamily: 'Lokaly Sans, ui-sans-serif, system-ui, sans-serif' },
    },
  })
  shared[kind] = instance
  return instance
}
