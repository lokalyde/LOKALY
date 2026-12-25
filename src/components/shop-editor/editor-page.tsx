'use client'

import * as React from 'react'
import Link from 'next/link'
import { ChevronRight, Lock } from 'lucide-react'
import { canSell } from '@shared/shop-editor/payouts'
import { LOCKED_MESSAGE, missingForPublish, type SectionId } from '@shared/shop-editor/shop'
import { Button } from '@/components/ui/button'
import { EditorLink, useEditor } from './editor-provider'
import { AccessibilitySection } from './accessibility-section'
import { CraftsSection, HighlightsSection } from './choice-sections'
import { ContactSection, HoursSection, NameSection, StorySection } from './form-sections'
import { LocationSection } from './location-section'
import { PhotosSection, SingleImageSection } from './image-sections'
import { PayoutsSection } from './payouts-section'
import { TeamSection } from './team-section'
import { NotSellingNotice } from './overview'
import { ShippingSection } from './shipping-section'
import { DoneBar, SectionFrame } from './section-frame'
import { SpecialDaysSection } from './special-days'
import { sectionHref } from './texts'
import { ShopAddress, StatusBadge, VisibilityControls } from './visibility'

/** PROJ-7: The content of one section (right part of "Shop bearbeiten"). */
export function SectionContent({ id }: { id: SectionId }) {
  switch (id) {
    case 'name':
      return <NameSection />
    case 'adresse':
      return <LocationSection />
    case 'geschichte':
      return <StorySection />
    case 'fotos':
      return <PhotosSection />
    case 'portraet':
      return <SingleImageSection kind="portraet" />
    case 'logo':
      return <SingleImageSection kind="logo" />
    case 'gewerk':
      return <CraftsSection />
    case 'highlights':
      return <HighlightsSection />
    case 'barrierefreiheit':
      return <AccessibilitySection />
    case 'team':
      return <TeamSection />
    case 'oeffnungszeiten':
      return <HoursSection />
    case 'sonderzeiten':
      return <SpecialDaysSection />
    case 'versand':
      return <ShippingSection />
    case 'auszahlungen':
      return <PayoutsSection />
    case 'kontakt':
      return <ContactSection />
    case 'sichtbarkeit':
      return <VisibilitySection />
  }
}

function VisibilitySection() {
  const { shop } = useEditor()
  const missing = missingForPublish(shop)
  const published = shop.visibility === 'veroeffentlicht'
  return (
    <SectionFrame section="sichtbarkeit" footer={<DoneBar />}>
      <div className="space-y-6">
        <div className="space-y-2">
          <StatusBadge shop={shop} />
          <ShopAddress shop={shop} />
          {!shop.slug && (
            <p className="text-sm text-pebble">Beim ersten Veröffentlichen bekommt deine Ladenseite eine feste Adresse aus dem Ladennamen.</p>
          )}
        </div>
        {!published && missing.length > 0 && (
          <div className="rounded-xl bg-paper p-5">
            <p className="text-base font-semibold text-ink">Das fehlt noch:</p>
            <ul className="mt-2 space-y-1">
              {missing.map((m) => (
                <li key={m.section}>
                  <EditorLink href={sectionHref(m.section)} className="inline-flex items-center gap-1 py-1 text-base text-ink underline underline-offset-4 hover:text-pebble">
                    {m.text} <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </EditorLink>
                </li>
              ))}
            </ul>
          </div>
        )}
        {published && !canSell(shop.payouts) && <NotSellingNotice className="mt-0" />}
        <VisibilityControls />
      </div>
    </SectionFrame>
  )
}

/** Access withdrawn (PROJ-6): nothing can be changed. */
export function LockedView() {
  return (
    <main className="mx-auto flex w-full flex-col items-center bg-snow px-6 py-20 text-center motion-safe:animate-fade-in">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-paper">
        <Lock className="h-9 w-9 text-ink" strokeWidth={1.25} aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink">Shop bearbeiten</h1>
      <p className="mt-3 text-lg text-pebble">{LOCKED_MESSAGE}</p>
      <Button asChild variant="secondary" className="mt-8 h-12 rounded-lg bg-cloud px-6 text-base font-semibold hover:bg-linen">
        <Link href="/mein-laden">Zu Heute</Link>
      </Button>
    </main>
  )
}
