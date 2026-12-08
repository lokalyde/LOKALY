import { useQuery } from '@tanstack/react-query'
import * as Linking from 'expo-linking'
import { Platform, View } from 'react-native'
import { Logo } from '@/components/lokaly/logo'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { isOutdated } from '@/lib/app-version'
import { appVersion } from '@/lib/config'
import { supabase } from '@/lib/supabase'

type MinimumVersion = { min_version: string | null; store_url: string | null }

/**
 * PROJ-3: Blocks versions older than the minimum the founder set in the database
 * (table app_versions, created in /backend). No connection or no entry = no block.
 */
export function UpdateGate({ children }: { children: React.ReactNode }) {
  const { data } = useQuery({
    queryKey: ['app-version', Platform.OS],
    enabled: Platform.OS === 'ios' || Platform.OS === 'android',
    staleTime: 60 * 60_000,
    retry: 0,
    queryFn: async (): Promise<MinimumVersion | null> => {
      const { data, error } = await supabase
        .from('app_versions')
        .select('min_version, store_url')
        .eq('platform', Platform.OS)
        .maybeSingle()
      if (error) return null
      return data
    },
  })

  if (!data || !isOutdated(appVersion, data.min_version)) return <>{children}</>
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-snow px-8">
      <Logo width={120} />
      <Text role="heading" className="mt-4 text-center text-[24px] font-bold text-ink">
        Bitte aktualisiere LOKALY
      </Text>
      <Text className="text-center text-sm leading-5 text-pebble">
        Diese Version wird nicht mehr unterstützt. Die neue Version gibt es kostenlos im{' '}
        {Platform.OS === 'ios' ? 'App Store' : 'Google Play Store'}.
      </Text>
      {data.store_url && (
        <Button variant="brand" size="form" className="mt-2" onPress={() => void Linking.openURL(data.store_url!)}>
          <Text>Jetzt aktualisieren</Text>
        </Button>
      )}
    </View>
  )
}
