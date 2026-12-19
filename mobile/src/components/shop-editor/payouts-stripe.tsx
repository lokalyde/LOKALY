import * as React from 'react'
import { View } from 'react-native'
import { ConnectAccountOnboarding, ConnectComponentsProvider, ConnectPayouts, loadConnectAndInitialize } from '@stripe/stripe-react-native'
import { fetchPayoutSession, payoutsErrorMessage, STRIPE_APPEARANCE_VARIABLES, STRIPE_LOCALE, STRIPE_UNREACHABLE } from '@shared/shop-editor/payouts'
import { appConfig } from '@/lib/config'
import { supabase } from '@/lib/supabase'
import type { PayoutFormsProps } from './payouts-embed'

/**
 * PROJ-9 (App, iOS/Android only): Stripe's embedded forms from the React Native SDK.
 * Loaded only outside Expo Go, because the SDK needs its own native code (dev build).
 */
// The section's error handler (the Stripe instance lives longer than one render).
let reportError: (message: string) => void = () => {}

export default function StripePayoutForms({ kind, onExit, onError }: PayoutFormsProps) {
  React.useEffect(() => {
    reportError = onError
  }, [onError])
  const [instance] = React.useState(() =>
    loadConnectAndInitialize({
      publishableKey: appConfig.stripePublishableKey,
      locale: STRIPE_LOCALE,
      fetchClientSecret: async () => {
        const answer = await fetchPayoutSession(supabase)
        if (!answer.ok) {
          reportError(payoutsErrorMessage(answer.error))
          throw new Error(answer.error)
        }
        return answer.value
      },
      appearance: { variables: { ...STRIPE_APPEARANCE_VARIABLES } },
    }),
  )

  return (
    <ConnectComponentsProvider connectInstance={instance}>
      {kind === 'onboarding' ? (
        <ConnectAccountOnboarding
          title="Auszahlungen einrichten"
          onExit={() => onExit?.()}
          collectionOptions={{ fields: 'eventually_due', futureRequirements: 'include' }}
          onLoadError={() => onError(STRIPE_UNREACHABLE)}
        />
      ) : (
        <View style={{ height: 680 }}>
          <ConnectPayouts style={{ flex: 1 }} onLoadError={() => onError(STRIPE_UNREACHABLE)} />
        </View>
      )}
    </ConnectComponentsProvider>
  )
}
