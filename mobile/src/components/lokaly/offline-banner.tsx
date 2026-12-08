import { onlineManager, useQueryClient } from '@tanstack/react-query'
import { WifiOff } from 'lucide-react-native'
import * as React from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'

export function useIsOnline() {
  return React.useSyncExternalStore(
    (cb) => onlineManager.subscribe(cb),
    () => onlineManager.isOnline(),
    () => true
  )
}

/** PROJ-3: Shown at the top while the phone has no internet. Data reloads automatically when back. */
export function OfflineBanner() {
  const online = useIsOnline()
  const queryClient = useQueryClient()
  if (online) return null
  return (
    <View accessibilityRole="alert" className="flex-row items-center gap-3 border-b border-linen bg-paper px-4 py-2.5">
      <Icon as={WifiOff} size={18} className="text-ink" />
      <Text className="flex-1 text-sm text-ink">Keine Internetverbindung</Text>
      <Button variant="outline" size="sm" onPress={() => void queryClient.refetchQueries()}>
        <Text>Erneut versuchen</Text>
      </Button>
    </View>
  )
}
