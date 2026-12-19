import * as WebBrowser from 'expo-web-browser'
import * as React from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { appConfig, isExpoGo } from '@/lib/config'

/**
 * PROJ-9 (App): Stripe's embedded payout forms. In the installed app (dev or store build)
 * they come from Stripe's React Native SDK; in Expo Go (no native Stripe code) and in the
 * browser preview the website's payout page opens instead.
 */

export interface PayoutFormsProps {
  kind: 'onboarding' | 'payouts'
  /** Onboarding closed (finished or stopped). */
  onExit?: () => void
  onError: (message: string) => void
}

export const PAYOUTS_WEB_PATH = '/konto/laden/auszahlungen'

export function openPayoutsOnWebsite() {
  return WebBrowser.openBrowserAsync(new URL(PAYOUTS_WEB_PATH, appConfig.websiteUrl).toString())
}

/** Whether this app can show Stripe's forms itself. */
export const nativeFormsAvailable = !isExpoGo && Boolean(appConfig.stripePublishableKey)

// Required lazily: the SDK's native part does not exist in Expo Go.
const StripePayoutForms: React.ComponentType<PayoutFormsProps> | null = nativeFormsAvailable
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./payouts-stripe').default
  : null

export function PayoutForms(props: PayoutFormsProps) {
  if (StripePayoutForms) return <StripePayoutForms {...props} />
  return <WebsiteFallback onDone={props.onExit} />
}

function WebsiteFallback({ onDone }: { onDone?: () => void }) {
  return (
    <View className="gap-3 rounded-xl bg-paper p-5">
      <Text className="text-base text-ink">In dieser Version der App kannst du die Stripe-Formulare nicht öffnen. Mach es einfach auf lokaly.de, dort meldest du dich mit deinem LOKALY-Konto an.</Text>
      <Button
        variant="outline"
        className="self-start rounded-lg border-ink"
        onPress={async () => {
          await openPayoutsOnWebsite()
          onDone?.()
        }}
      >
        <Text className="font-semibold text-ink">Auf lokaly.de öffnen</Text>
      </Button>
    </View>
  )
}
