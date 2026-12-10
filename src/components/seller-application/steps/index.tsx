'use client'

import type { StepProps } from '../wizard'
import { CraftsStep, HighlightsStep } from './choice-steps'
import { FilesStep } from './files-step'
import { HoursStep } from './hours-step'
import { PhaseIntroStep, StartStep } from './intro-steps'
import { OverviewStep } from './overview-step'
import { ConfirmStep, StoryStep } from './story-confirm-steps'
import { AddressStep, LinksStep, NameStep, OwnerStep, PhoneStep } from './text-steps'

/** Shows the question that belongs to a step (slugs from STEPS). */
export function StepContent({ slug, ...props }: StepProps & { slug: string }) {
  switch (slug) {
    case 'start':
      return <StartStep {...props} />
    case 'phase-1':
      return <PhaseIntroStep {...props} phase={1} />
    case 'phase-2':
      return <PhaseIntroStep {...props} phase={2} />
    case 'phase-3':
      return <PhaseIntroStep {...props} phase={3} />
    case 'name':
      return <NameStep {...props} />
    case 'inhaber':
      return <OwnerStep {...props} />
    case 'adresse':
      return <AddressStep {...props} />
    case 'telefon':
      return <PhoneStep {...props} />
    case 'highlights':
      return <HighlightsStep {...props} />
    case 'oeffnungszeiten':
      return <HoursStep {...props} />
    case 'gewerk':
      return <CraftsStep {...props} />
    case 'herstellung':
      return <StoryStep {...props} />
    case 'fotos':
      return <FilesStep {...props} kind="foto" />
    case 'links':
      return <LinksStep {...props} />
    case 'nachweis':
      return <FilesStep {...props} kind="nachweis" />
    case 'bestaetigungen':
      return <ConfirmStep {...props} />
    case 'ueberblick':
      return <OverviewStep {...props} />
    default:
      return null
  }
}
