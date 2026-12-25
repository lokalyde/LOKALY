import type { Metadata } from 'next'
import { DEFAULT_AREA } from '@shared/account/settings-areas'
import { Area } from './area'

export const metadata: Metadata = { title: 'Kontoeinstellungen · LOKALY' }

/** PROJ-53: Phone: only the list of areas; computer: "Persönliche Daten" on the right. */
export default async function AccountSettingsPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams
  return <Area id={DEFAULT_AREA} emailConfirmed={email === 'bestaetigt'} />
}
