import type { Metadata } from 'next'
import { MessageSquare } from 'lucide-react'
import { EMPTY_MESSAGES } from '@shared/seller/menu'
import { EmptyArea } from '@/components/seller/empty-area'

export const metadata: Metadata = { title: 'Nachrichten · Mein Laden · LOKALY' }

/** PROJ-52: Placeholder; messages between customers and sellers are not specified yet. */
export default function MessagesPage() {
  return <EmptyArea heading="Nachrichten" icon={MessageSquare} {...EMPTY_MESSAGES} />
}
