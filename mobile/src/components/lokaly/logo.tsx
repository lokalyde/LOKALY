import { Image } from 'expo-image'

/** PROJ-3: LOKALY word mark in Tealy (from assets/logos/lokaly-teal.svg). */
export function Logo({ width = 104 }: { width?: number }) {
  return (
    <Image
      source={require('@/assets/brand/logo-teal.png')}
      style={{ width, height: (width * 45) / 201 }}
      contentFit="contain"
      accessibilityLabel="LOKALY"
    />
  )
}
