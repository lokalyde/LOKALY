import { Wizard } from '@/components/seller-application/wizard'

export default async function ApplicationStepPage({
  params,
  searchParams,
}: {
  params: Promise<{ schritt: string }>
  searchParams: Promise<{ zurueck?: string }>
}) {
  const { schritt } = await params
  const { zurueck } = await searchParams
  return <Wizard slug={schritt} back={zurueck === 'ueberblick' ? 'ueberblick' : null} />
}
