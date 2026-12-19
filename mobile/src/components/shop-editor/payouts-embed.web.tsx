import * as React from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { appConfig } from '@/lib/config'

/**
 * PROJ-9 (App preview in the browser): Stripe's React Native SDK only runs on iOS and
 * Android, so the browser preview links to the website's payout page instead.
 */

export interface PayoutFormsProps {
  kind: 'onboarding' | 'payouts'
  onExit?: () => void
  onError: (message: string) => void
}

export const PAYOUTS_WEB_PATH = '/konto/laden/auszahlungen'

export function openPayoutsOnWebsite() {
  window.open(new URL(PAYOUTS_WEB_PATH, appConfig.websiteUrl).toString(), '_blank', 'noopener')
  return Promise.resolve()
}

export const nativeFormsAvailable = false

export function PayoutForms({ onExit }: PayoutFormsProps) {
  return (
    <View className="gap-3 rounded-xl bg-paper p-5">
      <Text className="text-base text-ink">Die Stripe-Formulare gibt es in der installierten App und auf lokaly.de.</Text>
      <Button
        variant="outline"
        className="self-start rounded-lg border-ink"
        onPress={async () => {
          await openPayoutsOnWebsite()
          onExit?.()
        }}
      >
        <Text className="font-semibold text-ink">Auf lokaly.de öffnen</Text>
      </Button>
    </View>
  )
}
