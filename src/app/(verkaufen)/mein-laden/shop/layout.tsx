import { redirect } from 'next/navigation'
import { LockedView } from '@/components/shop-editor/editor-page'
import { EditorProvider } from '@/components/shop-editor/editor-provider'
import { EditorShell } from '@/components/shop-editor/editor-shell'
import { readOwnShop } from '@/lib/shop-editor/data'
import { getViewer } from '@/lib/seller/viewer'
import { createClient } from '@/lib/supabase/server'

/**
 * PROJ-7 (redesign): "Shop bearbeiten" in the seller area. Loads the shop once; the list
 * on the left stays while sections change on the right.
 */
export default async function ShopEditorLayout({ children }: { children: React.ReactNode }) {
  const [loaded, viewer] = await Promise.all([createClient().then(readOwnShop), getViewer()])
  if (loaded.kind === 'abgemeldet') redirect('/anmelden?weiter=/mein-laden/shop')
  if (loaded.kind === 'kein-zugang') redirect('/mein-laden')
  if (loaded.kind === 'gesperrt') return <LockedView />
  return (
    <EditorProvider shop={loaded.shop} today={loaded.today} ownerFirstName={viewer.firstName}>
      <EditorShell>{children}</EditorShell>
    </EditorProvider>
  )
}
