import type { Metadata } from 'next'
import { Sparkles } from 'lucide-react'
import { EMPTY_EXPERIENCES } from '@shared/seller/menu'
import { EmptyArea } from '@/components/seller/empty-area'

export const metadata: Metadata = { title: 'Erlebnisse · Mein Laden · LOKALY' }

/** PROJ-52: Placeholder until workshops and experiences (PROJ-31) are built. */
export default function ExperiencesPage() {
  return <EmptyArea heading="Erlebnisse" icon={Sparkles} {...EMPTY_EXPERIENCES} />
}
