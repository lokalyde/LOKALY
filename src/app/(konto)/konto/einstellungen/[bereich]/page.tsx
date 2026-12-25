import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { areaTitle, isSettingsArea } from '@shared/account/settings-areas'
import { Area } from '../area'

export async function generateMetadata({ params }: { params: Promise<{ bereich: string }> }): Promise<Metadata> {
  const { bereich } = await params
  return { title: `${isSettingsArea(bereich) ? areaTitle(bereich) : 'Kontoeinstellungen'} · Kontoeinstellungen · LOKALY` }
}

/** PROJ-53: One area, e.g. /konto/einstellungen/anmeldung-und-sicherheit. */
export default async function AccountAreaPage({ params, searchParams }: { params: Promise<{ bereich: string }>; searchParams: Promise<{ email?: string }> }) {
  const [{ bereich }, { email }] = await Promise.all([params, searchParams])
  if (!isSettingsArea(bereich)) notFound()
  return <Area id={bereich} emailConfirmed={email === 'bestaetigt'} />
}
