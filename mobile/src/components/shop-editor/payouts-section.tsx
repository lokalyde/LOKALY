import { Building2, CircleAlert, CircleCheck, Clock, IdCard, Landmark, RefreshCw } from 'lucide-react-native'
import * as React from 'react'
import { ActivityIndicator, View } from 'react-native'
import {
  fetchPayoutStatus,
  FIRST_PAYOUT_HINT,
  formatDeadline,
  PAYOUT_NEEDS,
  PAYOUT_STATUS_LABELS,
  payoutsErrorMessage,
  PAYOUTS_UNAVAILABLE,
  payoutStatus,
  payoutStatusText,
  requirementLabels,
  type PayoutAccount,
  type PayoutStatus,
} from '@shared/shop-editor/payouts'
import { formatEuro } from '@shared/shop-editor/shipping'
import { ErrorAlert } from '@/components/lokaly/error-alert'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { appConfig } from '@/lib/config'
import { offlineMessage } from '@/lib/network'
import { useEditor } from '@/lib/shop-editor'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { DoneBar, SectionFrame } from './frame'
import { openPayoutsOnWebsite, PayoutForms } from './payouts-embed'

/**
 * PROJ-9 (App): "Auszahlungen", like on the website. Set-up and payouts (balance, list,
 * rhythm, bank account) run in Stripe's forms; company data at Stripe is changed on the
 * website, because Stripe's app SDK does not offer that form yet.
 */

const NEED_ICONS = [IdCard, Building2, Landmark]

export function PayoutsSection() {
  const { shop, run, show } = useEditor()
  const payouts = shop.payouts
  const status = payoutStatus(payouts)
  const published = shop.visibility === 'veroeffentlicht'
  const hasKey = Boolean(appConfig.stripePublishableKey)

  const [checking, setChecking] = React.useState(true)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [onboarding, setOnboarding] = React.useState(false)

  const shopRef = React.useRef(shop)
  React.useEffect(() => {
    shopRef.current = shop
  }, [shop])

  /** Fetches the status from Stripe and shows it (the spinner is switched on by the caller). */
  const load = React.useCallback(async () => {
    const offline = offlineMessage()
    const answer = offline ? null : await fetchPayoutStatus(supabase)
    if (!answer) {
      setChecking(false)
      setProblem(offline)
      return
    }
    setChecking(false)
    if (!answer.ok) {
      setProblem(payoutsErrorMessage(answer.error))
      if (answer.error === 'gesperrt') await run(async () => ({ ok: false, code: 'gesperrt', message: payoutsErrorMessage('gesperrt') }))
      return
    }
    setProblem(null)
    show({ ...shopRef.current, payouts: answer.value })
  }, [run, show])

  const refresh = () => {
    setChecking(true)
    void load()
  }

  // The status is fetched fresh once when the section opens ("checking" starts as true).
  React.useEffect(() => {
    let active = true
    void Promise.resolve().then(() => (active ? load() : undefined))
    return () => {
      active = false
    }
  }, [load])

  const finishOnboarding = () => {
    setOnboarding(false)
    refresh()
  }

  const showMoney = payouts.detailsSubmitted && (status === 'eingerichtet' || status === 'braucht_etwas' || status === 'auszahlungen_pausiert')
  const needsMore = status === 'braucht_etwas' || status === 'gestoppt' || status === 'auszahlungen_pausiert'
  const canStart = hasKey && !checking && !problem

  return (
    <SectionFrame section="auszahlungen" footer={<DoneBar note="Deine Angaben gehen direkt an Stripe." />}>
      <View className="gap-8">
        {!hasKey && <ErrorAlert tone="info">{PAYOUTS_UNAVAILABLE}</ErrorAlert>}
        {problem && (
          <View className="gap-3">
            <ErrorAlert>{problem}</ErrorAlert>
            <Button variant="outline" className="self-start rounded-lg border-ink" disabled={checking} onPress={refresh}>
              <Icon as={RefreshCw} size={16} className="text-ink" />
              <Text className="font-semibold text-ink">Erneut versuchen</Text>
            </Button>
          </View>
        )}

        <StatusPanel payouts={payouts} status={status} published={published} checking={checking} />

        {status === 'fehlt' && (
          <View className="gap-6">
            <NeedsList />
            <View className="gap-2">
              <Button variant="brand" disabled={!canStart} onPress={() => setOnboarding(true)} className="h-12 self-start rounded-lg px-6">
                {checking ? (
                  <ActivityIndicator color="#ffffff" accessibilityLabel="Status wird geprüft" />
                ) : (
                  <Text className="text-base font-semibold">{payouts.hasAccount ? 'Einrichtung fortsetzen' : 'Auszahlungen einrichten'}</Text>
                )}
              </Button>
              <Text className="text-sm text-pebble">Dauert meist 5 bis 10 Minuten. Stripe prüft deine Angaben, LOKALY speichert keine Bank- oder Ausweisdaten.</Text>
            </View>
          </View>
        )}

        {needsMore && (
          <Button disabled={!canStart} onPress={() => setOnboarding(true)} className="h-12 self-start rounded-lg bg-ink px-6 active:bg-ink/90">
            <Text className="text-base font-semibold text-snow">Fehlende Angaben nachreichen</Text>
          </Button>
        )}

        {onboarding && <PayoutForms kind="onboarding" onExit={finishOnboarding} onError={setProblem} />}

        {showMoney && hasKey && (
          <View className="gap-4">
            <Text role="heading" className="text-[22px] font-medium tracking-tight text-ink">
              Guthaben und Auszahlungen
            </Text>
            <View className="flex-row items-start gap-3 rounded-xl bg-paper p-5">
              <Icon as={Clock} size={20} strokeWidth={1.75} className="mt-0.5 text-ink" />
              <View className="flex-1 gap-1">
                <Text className="text-base text-ink">
                  Wartet auf Versand oder Abholung: <Text className="text-base font-semibold text-ink">{formatEuro(payouts.heldCents)}</Text>
                </Text>
                <Text className="text-sm text-pebble">
                  Geld aus Bestellungen geben wir frei, sobald sie versendet oder abgeholt sind. Danach kommt es mit der nächsten Auszahlung.
                </Text>
              </View>
            </View>
            <Text className="text-sm text-pebble">
              Unten siehst du, was unterwegs zu dir ist und was als Nächstes ausgezahlt wird. Dort änderst du auch deinen Auszahlungsrhythmus (Standard: täglich) und dein
              Bankkonto. Für Änderungen am Bankkonto bestätigt Stripe zuerst mit einem Code, dass du es bist. {FIRST_PAYOUT_HINT}
            </Text>
            <PayoutForms kind="payouts" onError={setProblem} />

            <View className="mt-4 gap-3 border-t border-linen pt-8">
              <Text role="heading" className="text-[22px] font-medium tracking-tight text-ink">
                Firmendaten bei Stripe
              </Text>
              <Text className="text-sm text-pebble">
                Firmenadresse, vertretungsberechtigte Person und weitere Angaben änderst du auf lokaly.de. Dort meldest du dich mit deinem LOKALY-Konto an.
              </Text>
              <Button variant="outline" className="self-start rounded-lg border-ink" onPress={() => void openPayoutsOnWebsite()}>
                <Text className="font-semibold text-ink">Firmendaten auf lokaly.de ändern</Text>
              </Button>
            </View>
          </View>
        )}
      </View>
    </SectionFrame>
  )
}

const BADGE_TONE: Record<PayoutStatus, { box: string; text: string }> = {
  fehlt: { box: 'bg-cloud', text: 'text-ink' },
  in_pruefung: { box: 'bg-cloud', text: 'text-ink' },
  eingerichtet: { box: 'bg-tealy', text: 'text-snow' },
  braucht_etwas: { box: 'bg-destructive/10', text: 'text-destructive' },
  auszahlungen_pausiert: { box: 'bg-destructive/10', text: 'text-destructive' },
  gestoppt: { box: 'bg-destructive/10', text: 'text-destructive' },
  abgelehnt: { box: 'bg-destructive/10', text: 'text-destructive' },
}

function StatusPanel({ payouts, status, published, checking }: { payouts: PayoutAccount; status: PayoutStatus; published: boolean; checking: boolean }) {
  const labels = requirementLabels(payouts.requirements)
  const showRequirements = labels.length > 0 && status !== 'fehlt' && status !== 'abgelehnt'
  const icon = status === 'eingerichtet' ? CircleCheck : status === 'in_pruefung' ? Clock : CircleAlert
  const iconTone = status === 'eingerichtet' ? 'text-tealy' : status === 'fehlt' || status === 'in_pruefung' ? 'text-ink' : 'text-destructive'
  return (
    <View className="gap-4 rounded-xl border border-linen p-5" accessibilityLabel={`Status: ${PAYOUT_STATUS_LABELS[status]}`}>
      <View className="flex-row flex-wrap items-center gap-3">
        <Icon as={icon} size={20} strokeWidth={1.75} className={iconTone} />
        <Text role="heading" className="text-base font-semibold text-ink">
          Status
        </Text>
        <View className={cn('rounded-full px-3 py-1', BADGE_TONE[status].box)}>
          <Text className={cn('text-[13px] font-semibold', BADGE_TONE[status].text)}>{PAYOUT_STATUS_LABELS[status]}</Text>
        </View>
        {checking && <ActivityIndicator size="small" color="#6a6a6a" accessibilityLabel="Status wird bei Stripe geprüft" />}
      </View>
      <Text className="text-base leading-normal text-ink">{payoutStatusText(status, published)}</Text>
      {showRequirements && (
        <View className="gap-2 rounded-lg bg-paper p-4">
          <Text className="text-sm font-semibold text-ink">Stripe braucht{payouts.deadline ? ` bis ${formatDeadline(payouts.deadline)}` : ''}:</Text>
          {labels.map((label) => (
            <Text key={label} className="text-sm text-ink">
              • {label}
            </Text>
          ))}
        </View>
      )}
    </View>
  )
}

function NeedsList() {
  return (
    <View className="gap-4">
      <Text role="heading" className="text-[22px] font-medium tracking-tight text-ink">
        Das brauchst du
      </Text>
      {PAYOUT_NEEDS.map((need, i) => (
        <View key={need.title} className="flex-row items-start gap-4">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-paper">
            <Icon as={NEED_ICONS[i]} size={20} strokeWidth={1.5} className="text-ink" />
          </View>
          <View className="flex-1 pt-0.5">
            <Text className="text-base font-semibold text-ink">{need.title}</Text>
            <Text className="text-sm text-pebble">{need.text}</Text>
          </View>
        </View>
      ))}
      <Text className="text-sm text-pebble">
        Wir haben Firmenname, Adresse und E-Mail aus deinem Antrag schon eingetragen. Stripe ist unser Zahlungspartner und prüft die Angaben, wie es das Gesetz für
        Zahlungen verlangt.
      </Text>
    </View>
  )
}
