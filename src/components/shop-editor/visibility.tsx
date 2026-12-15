'use client'

import * as React from 'react'
import { missingForPublish, SHOP_PATH, type Shop } from '@shared/shop-editor/shop'
import { SpotlightButton } from '@/components/auth/spotlight-button'
import { LoadingDots } from '@/components/loading-dots'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { publishShop, unpublishShop } from '@/lib/shop-editor/actions'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'

const dateTime = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' })

export function StatusBadge({ shop, className }: { shop: Shop; className?: string }) {
  const published = shop.visibility === 'veroeffentlicht'
  return (
    <Badge
      variant="secondary"
      className={cn('gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold', published ? 'bg-ink text-snow hover:bg-ink' : 'bg-cloud text-ink hover:bg-cloud', className)}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', published ? 'bg-snow' : 'bg-pebble')} />
      {published && shop.publishedSince ? `Veröffentlicht seit ${dateTime.format(new Date(shop.publishedSince))}` : 'Nicht veröffentlicht'}
    </Badge>
  )
}

/** Fixed address of the public page, once the shop was published for the first time. */
export function ShopAddress({ shop }: { shop: Shop }) {
  if (!shop.slug) return null
  return (
    <p className="text-sm text-pebble">
      Adresse deiner Ladenseite: <span className="font-medium text-ink">{SHOP_PATH + shop.slug}</span>
    </p>
  )
}

/** "Laden veröffentlichen" or "Laden offline nehmen" (asks first). */
export function VisibilityControls({ align = 'start' }: { align?: 'start' | 'end' }) {
  const { shop, apply, locked } = useEditor()
  const [busy, setBusy] = React.useState(false)
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null)
  const published = shop.visibility === 'veroeffentlicht'
  const ready = missingForPublish(shop).length === 0

  async function run(action: () => ReturnType<typeof publishShop>) {
    setBusy(true)
    setMessage(null)
    const result = apply(await action())
    setBusy(false)
    setMessage({ ok: result.ok, text: result.ok ? result.message ?? 'Gespeichert.' : result.message })
  }

  return (
    <div className={cn('flex flex-col gap-2', align === 'end' ? 'sm:items-end' : 'items-start')}>
      {published ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={busy || locked} className="h-12 rounded-lg border-ink px-6 text-base font-semibold">
              {busy ? <LoadingDots label="Wird offline genommen" /> : 'Laden offline nehmen'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Laden offline nehmen?</AlertDialogTitle>
              <AlertDialogDescription>
                Deine Ladenseite ist dann sofort nicht mehr öffentlich, auch die Bilder nicht. Alle Angaben bleiben erhalten, und du kannst
                den Laden jederzeit wieder veröffentlichen.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Abbrechen</AlertDialogCancel>
              <AlertDialogAction onClick={() => run(unpublishShop)}>Offline nehmen</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <SpotlightButton
          type="button"
          disabled={!ready || busy || locked}
          onClick={() => run(publishShop)}
          className="h-12 min-w-[200px] rounded-lg px-6 text-base font-semibold"
        >
          {busy ? <LoadingDots label="Wird veröffentlicht" /> : 'Laden veröffentlichen'}
        </SpotlightButton>
      )}
      <p aria-live="polite" className={cn('min-h-5 text-sm', message?.ok === false ? 'font-medium text-destructive' : 'text-pebble')}>
        {message?.text ?? (!published && !ready ? 'Ergänze zuerst die fehlenden Angaben.' : '')}
      </p>
    </div>
  )
}
