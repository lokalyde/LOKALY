'use client'

import * as React from 'react'
import Image from 'next/image'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { ArrowLeft, BatteryFull, Eye, Heart, Menu, Monitor, Search, Share, Smartphone, Wifi, X } from 'lucide-react'
import { craftName } from '@shared/seller-application/lists'
import { gallery, portrait, type Shop } from '@shared/shop-editor/shop'
import { sinceLabel } from '@shared/seller/editor-cards'
import { cn } from '@/lib/utils'
import { useEditor } from './editor-provider'

/**
 * PROJ-7 "Vorschau" (founder's request 2026-12-25, after Airbnb's "Anzeigen"): how customers will
 * see the shop page. The shop page itself does not exist yet (PROJ-12), so this shows a placeholder
 * with the main parts: LOKALY header (logo, search, profile picture, menu), the shop name and grey
 * areas for photos and text. On a computer it switches between "Desktop" and "Mobil" – one frame
 * that changes its size smoothly; on phones and tablets there is only the mobile view.
 */

type Device = 'desktop' | 'mobile'

const WIDE = '(min-width: 1024px)'
function useWide() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  )
}

/** The floating black "Vorschau" button (bottom of the card list) and the preview it opens. */
/** `compact`: round eye button for the collapsed left column of "Shop bearbeiten" (2026-12-26). */
export function PreviewButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [device, setDevice] = React.useState<Device>('desktop')
  const wide = useWide()
  const shown: Device = wide ? device : 'mobile'

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        aria-label={compact ? 'Vorschau' : undefined}
        title={compact ? 'Vorschau' : undefined}
        className={cn(
          'pointer-events-auto flex h-12 items-center rounded-full bg-ink text-base font-medium text-snow shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-[transform,background-color] [transition-duration:200ms] hover:bg-black active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:active:scale-100',
          compact ? 'w-12 justify-center' : 'gap-2.5 pl-5 pr-6',
        )}
        onClick={() => setDevice('desktop')}
      >
        <Eye className="h-5 w-5" aria-hidden="true" />
        {!compact && 'Vorschau'}
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            'fixed inset-0 z-[70] flex flex-col items-center bg-[#f7f7f7] outline-none',
            // Editor → preview: fades in and rises a little; closing goes back the same way
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0',
            'data-[state=open]:zoom-in-[0.98] data-[state=closed]:zoom-out-[0.98] data-[state=open]:slide-in-from-bottom-4 data-[state=closed]:slide-out-to-bottom-4',
            '[animation-timing-function:cubic-bezier(0.2,0,0,1)] data-[state=open]:[animation-duration:400ms] data-[state=closed]:[animation-duration:250ms] motion-reduce:!animate-none',
          )}
        >
          <DialogPrimitive.Title className="sr-only">Vorschau deiner Ladenseite</DialogPrimitive.Title>

          <div className="relative flex h-[88px] w-full shrink-0 items-center justify-center px-5 lg:h-[120px]">
            <DialogPrimitive.Close
              aria-label="Vorschau schließen"
              className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-snow text-ink shadow-[0_1px_4px_rgba(0,0,0,0.12)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:left-[108px] lg:h-12 lg:w-12"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
            {wide && <DeviceSwitch device={device} onChange={setDevice} />}
            {!wide && <p className="text-[15px] font-medium text-ink">Vorschau</p>}
          </div>

          <div className="flex min-h-0 w-full flex-1 justify-center px-4 pb-6 lg:pb-10">
            <Frame device={shown} />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Two round buttons; the black circle slides to the chosen one. */
function DeviceSwitch({ device, onChange }: { device: Device; onChange: (d: Device) => void }) {
  const button =
    'relative z-10 flex h-12 w-12 items-center justify-center rounded-full transition-colors [transition-duration:300ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
  return (
    <div role="group" aria-label="Ansicht" className="relative flex gap-1">
      <span
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-0 h-12 w-12 rounded-full bg-ink transition-transform [transition-duration:450ms] [transition-timing-function:cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
          device === 'mobile' && 'translate-x-[52px]',
        )}
      />
      <button type="button" aria-pressed={device === 'desktop'} aria-label="Desktop" title="Desktop" onClick={() => onChange('desktop')} className={cn(button, device === 'desktop' ? 'text-snow' : 'text-pebble hover:text-ink')}>
        <Monitor className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" aria-pressed={device === 'mobile'} aria-label="Mobil" title="Mobil" onClick={() => onChange('mobile')} className={cn(button, device === 'mobile' ? 'text-snow' : 'text-pebble hover:text-ink')}>
        <Smartphone className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}

/**
 * One white frame that changes its size and corners between desktop and phone; the two contents
 * keep their own fixed width (no reflow while it moves) and cross-fade.
 */
function Frame({ device }: { device: Device }) {
  const { shop, ownerFirstName } = useEditor()
  const desktop = device === 'desktop'
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-snow shadow-[0_6px_30px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.03)]',
        'transition-[width,height,border-radius] [transition-duration:550ms] [transition-timing-function:cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
        desktop ? 'h-full w-[min(1640px,calc(100vw-216px))] rounded-[28px]' : 'h-full max-h-[820px] w-[min(390px,calc(100vw-32px))] rounded-[44px]',
      )}
    >
      <div
        aria-hidden={!desktop || undefined}
        className={cn(
          'absolute inset-y-0 left-1/2 w-[min(1640px,calc(100vw-216px))] -translate-x-1/2 transition-opacity motion-reduce:transition-none',
          desktop ? 'opacity-100 [transition-delay:150ms] [transition-duration:350ms]' : 'pointer-events-none opacity-0 [transition-duration:150ms]',
        )}
      >
        <DesktopPage shop={shop} firstName={ownerFirstName} />
      </div>
      <div
        aria-hidden={desktop || undefined}
        className={cn(
          'absolute inset-y-0 left-1/2 w-[min(390px,calc(100vw-32px))] -translate-x-1/2 transition-opacity motion-reduce:transition-none',
          desktop ? 'pointer-events-none opacity-0 [transition-duration:150ms]' : 'opacity-100 [transition-delay:200ms] [transition-duration:350ms]',
        )}
      >
        <MobilePage shop={shop} firstName={ownerFirstName} />
      </div>
    </div>
  )
}

// --- Placeholder pages ----------------------------------------------------------------------

const block = 'rounded-md bg-paper'

function Avatar({ shop, firstName, size }: { shop: Shop; firstName: string | null; size: 'sm' | 'md' }) {
  const photo = portrait(shop)
  const box = size === 'sm' ? 'h-10 w-10 text-sm' : 'h-14 w-14 text-lg'
  if (photo) return <Image src={photo.url} alt="" width={56} height={56} unoptimized className={cn(box, 'shrink-0 rounded-full object-cover')} />
  return <span className={cn(box, 'flex shrink-0 items-center justify-center rounded-full bg-paper font-medium text-ink')}>{(firstName || shop.name).slice(0, 1).toUpperCase()}</span>
}

const sinceYear = (shop: Shop) => (shop.publishedSince ? Number(shop.publishedSince.slice(0, 4)) : null)
const tagline = (shop: Shop) => [shop.mainCraft ? craftName(shop.mainCraft) : null, shop.city ? `in ${shop.city}` : null].filter(Boolean).join(' ')

function NotPublished({ shop }: { shop: Shop }) {
  if (shop.visibility === 'veroeffentlicht') return null
  return <p className="mt-3 text-center text-[13px] leading-snug text-ink">Dein Laden ist noch nicht für alle sichtbar.</p>
}

function DesktopPage({ shop, firstName }: { shop: Shop; firstName: string | null }) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex h-[84px] shrink-0 items-center justify-between border-b border-linen px-12">
        <Image src="/brand/lokaly-teal.svg" alt="LOKALY" width={110} height={25} className="h-auto w-[110px]" />
        <div className="flex h-14 w-[440px] items-center gap-4 rounded-full pl-7 pr-2 shadow-[0_0_0_1px_#dddddd,0_3px_12px_rgba(0,0,0,0.08)]">
          <span className={cn(block, 'h-3 w-20')} />
          <span className="h-6 w-px bg-linen" />
          <span className={cn(block, 'h-3 w-16')} />
          <span className="h-6 w-px bg-linen" />
          <span className={cn(block, 'h-3 flex-1')} />
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-snow">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn(block, 'mr-3 h-3 w-24')} />
          <Avatar shop={shop} firstName={firstName} size="sm" />
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink">
            <Menu className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-hidden px-[8%] pt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[28px] font-medium tracking-[-0.02em] text-ink">{shop.name}</h2>
          <div className="flex items-center gap-6 text-sm font-medium text-ink">
            <span className="flex items-center gap-2"><Share className="h-4 w-4" aria-hidden="true" />Teilen</span>
            <span className="flex items-center gap-2"><Heart className="h-4 w-4" aria-hidden="true" />Merken</span>
          </div>
        </div>
        <div className="mt-6 grid h-[min(380px,38vh)] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl">
          <span className="col-span-2 row-span-2 bg-linen" />
          <span className="bg-linen" />
          <span className="bg-linen" />
          <span className="bg-linen" />
          <span className="bg-linen" />
        </div>
        <div className="mt-8 grid grid-cols-[1fr_340px] gap-16">
          <div>
            <p className="text-[22px] font-medium text-ink">{tagline(shop) || 'Dein Laden'}</p>
            <span className={cn(block, 'mt-3 block h-3 w-3/4')} />
            <span className={cn(block, 'mt-2 block h-3 w-1/2')} />
            <div className="mt-6 flex items-center gap-4 border-t border-linen pt-6">
              <Avatar shop={shop} firstName={firstName} size="md" />
              <div>
                <p className="text-base font-medium text-ink">{firstName ? `Ein Laden von ${firstName}` : shop.name}</p>
                <p className="text-sm text-pebble">{sinceLabel(sinceYear(shop))}</p>
              </div>
            </div>
          </div>
          <div className="self-start rounded-2xl p-6 shadow-[0_0_0_1px_#dddddd,0_6px_16px_rgba(0,0,0,0.08)]">
            <span className={cn(block, 'block h-3 w-1/2')} />
            <span className="mt-5 flex h-12 items-center justify-center rounded-lg bg-paper text-base font-medium text-mist">Zum Sortiment</span>
            <NotPublished shop={shop} />
          </div>
        </div>
      </div>
    </div>
  )
}

function MobilePage({ shop, firstName }: { shop: Shop; firstName: string | null }) {
  const photos = gallery(shop).length
  const circle = 'flex h-10 w-10 items-center justify-center rounded-full bg-snow/85 text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-12 shrink-0 items-center justify-between px-8 text-[15px] font-semibold text-ink">
        <span>9:41</span>
        <span className="flex items-center gap-1.5">
          <Wifi className="h-4 w-4" aria-hidden="true" />
          <BatteryFull className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <div className="relative h-[40%] shrink-0 bg-linen">
        <span className={cn(circle, 'absolute left-4 top-4')}><ArrowLeft className="h-4 w-4" aria-hidden="true" /></span>
        <span className={cn(circle, 'absolute right-16 top-4')}><Share className="h-4 w-4" aria-hidden="true" /></span>
        <span className={cn(circle, 'absolute right-4 top-4')}><Heart className="h-4 w-4" aria-hidden="true" /></span>
        {photos > 0 && <span className="absolute bottom-8 right-4 rounded-md bg-ink/70 px-2 py-0.5 text-xs font-medium text-snow">1 / {photos}</span>}
      </div>
      <div className="relative -mt-5 flex min-h-0 flex-1 flex-col rounded-t-[24px] bg-snow">
        <div className="min-h-0 flex-1 overflow-hidden px-6 pt-7 text-center">
          <h2 className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink">{shop.name}</h2>
          <p className="mt-3 text-[15px] text-pebble">{tagline(shop) || 'Dein Laden'}</p>
          <span className={cn(block, 'mx-auto mt-3 block h-3 w-2/3')} />
          <span className={cn(block, 'mx-auto mt-2 block h-3 w-1/2')} />
          <div className="mt-6 flex items-center gap-4 border-y border-linen py-5 text-left">
            <Avatar shop={shop} firstName={firstName} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-base font-medium text-ink">{firstName ? `Ein Laden von ${firstName}` : shop.name}</p>
              <p className="text-sm text-pebble">{sinceLabel(sinceYear(shop))}</p>
            </div>
          </div>
        </div>
        <div className="shrink-0 border-t border-linen px-6 pb-7 pt-4">
          <span className="flex h-12 items-center justify-center rounded-lg bg-paper text-base font-medium text-mist">Zum Sortiment</span>
          <NotPublished shop={shop} />
        </div>
      </div>
    </div>
  )
}
