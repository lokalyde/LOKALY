'use client'

import * as React from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  addressSchema,
  businessNameSchema,
  linksSchema,
  NAME_MAX,
  ownerSchema,
  phoneSchema,
} from '@shared/seller-application/schemas'
import { Form } from '@/components/ui/form'
import { FloatingField, StepHeading } from '../fields'
import { FORM_ID, type StepProps } from '../wizard'

export function NameStep({ application, complete }: StepProps) {
  const schema = z.object({ businessName: businessNameSchema })
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { businessName: application.businessName } })
  return (
    <>
      <StepHeading title="Wie heißt dein Laden?">So steht er später auf LOKALY. Ändern kannst du den Namen jederzeit.</StepHeading>
      <Form {...form}>
        <form id={FORM_ID} onSubmit={form.handleSubmit((v) => complete(v))} noValidate>
          <FloatingField control={form.control} name="businessName" label="Name des Ladens oder Betriebs" autoComplete="organization" maxLength={NAME_MAX} autoFocus />
        </form>
      </Form>
    </>
  )
}

export function OwnerStep({ application, complete }: StepProps) {
  const form = useForm({
    resolver: zodResolver(ownerSchema),
    defaultValues: { ownerFirstName: application.ownerFirstName, ownerLastName: application.ownerLastName },
  })
  return (
    <>
      <StepHeading title="Wem gehört der Laden?">Name der Inhaberin oder des Inhabers, wie in der Gewerbeanmeldung.</StepHeading>
      <Form {...form}>
        <form id={FORM_ID} onSubmit={form.handleSubmit((v) => complete(v))} noValidate className="grid gap-3 sm:grid-cols-2">
          <FloatingField control={form.control} name="ownerFirstName" label="Vorname" autoComplete="given-name" autoFocus />
          <FloatingField control={form.control} name="ownerLastName" label="Nachname" autoComplete="family-name" />
        </form>
      </Form>
    </>
  )
}

export function AddressStep({ application, complete }: StepProps) {
  const form = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      street: application.street,
      houseNumber: application.houseNumber,
      postalCode: application.postalCode,
      city: application.city,
    },
  })
  return (
    <>
      <StepHeading title="Wo ist dein Laden?">Die Adresse deines Ladengeschäfts. Kundinnen und Kunden sehen sie später auf deiner Ladenseite.</StepHeading>
      <Form {...form}>
        <form id={FORM_ID} onSubmit={form.handleSubmit((v) => complete(v))} noValidate className="space-y-3">
          <div className="grid grid-cols-[1fr_6.5rem] gap-3">
            <FloatingField control={form.control} name="street" label="Straße" autoComplete="address-line1" autoFocus />
            <FloatingField control={form.control} name="houseNumber" label="Nr." autoComplete="address-line2" />
          </div>
          <div className="grid grid-cols-[6.5rem_1fr] gap-3">
            <FloatingField control={form.control} name="postalCode" label="PLZ" autoComplete="postal-code" inputMode="numeric" maxLength={5} />
            <FloatingField control={form.control} name="city" label="Ort" autoComplete="address-level2" />
          </div>
        </form>
      </Form>
    </>
  )
}

export function PhoneStep({ application, complete }: StepProps) {
  const schema = z.object({ phone: phoneSchema })
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { phone: application.phone } })
  return (
    <>
      <StepHeading title="Wie erreichen wir dich?">Falls wir bei der Prüfung eine Frage haben. Die Nummer sieht nur das LOKALY-Team.</StepHeading>
      <Form {...form}>
        <form id={FORM_ID} onSubmit={form.handleSubmit((v) => complete(v))} noValidate>
          <FloatingField control={form.control} name="phone" label="Telefonnummer" type="tel" autoComplete="tel" inputMode="tel" autoFocus />
        </form>
      </Form>
    </>
  )
}

export function LinksStep({ application, complete, setHasAnswer }: StepProps) {
  const form = useForm({
    resolver: zodResolver(linksSchema),
    defaultValues: { website: application.website, instagram: application.instagram ? `@${application.instagram}` : '' },
  })
  const [website, instagram] = useWatch({ control: form.control, name: ['website', 'instagram'] })
  React.useEffect(() => setHasAnswer(Boolean(website?.trim() || instagram?.trim())), [website, instagram, setHasAnswer])
  return (
    <>
      <StepHeading title="Wo findet man dich im Netz?">Optional. Hilft uns, deinen Laden kennenzulernen.</StepHeading>
      <Form {...form}>
        <form id={FORM_ID} onSubmit={form.handleSubmit((v) => complete(v))} noValidate className="space-y-3">
          <FloatingField control={form.control} name="website" label="Website" type="url" inputMode="url" autoComplete="url" autoFocus />
          <FloatingField control={form.control} name="instagram" label="Instagram" autoComplete="off" />
        </form>
      </Form>
    </>
  )
}
