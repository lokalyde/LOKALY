import { redirect } from 'next/navigation'
import type { SettingsAreaId } from '@shared/account/settings-areas'
import { PaymentsArea, PersonalArea, SecurityArea } from '@/components/account/areas'
import { EditorProvider } from '@/components/shop-editor/editor-provider'
import { LockedPayouts, PayoutsSection } from '@/components/shop-editor/payouts-section'
import { hasWithdrawnShop } from '@/lib/seller/viewer'
import { readOwnShop } from '@/lib/shop-editor/data'
import { loadAccount } from './data'

/** PROJ-53: Content of one area (right side). */
export async function Area({ id, emailConfirmed = false }: { id: SettingsAreaId; emailConfirmed?: boolean }) {
  const account = await loadAccount()
  switch (id) {
    case 'persoenliche-daten':
      return <PersonalArea firstName={account.firstName} email={account.email} pendingEmail={account.pendingEmail} confirmed={emailConfirmed} />
    case 'anmeldung-und-sicherheit':
      return <SecurityArea hasPassword={account.hasPassword} providers={account.providers} factorId={account.factorId} admin={account.admin} />
    case 'zahlungen-und-auszahlungen': {
      // Only sellers with a shop; also while locked, with or without the role (BUG-1 of
      // PROJ-9, 2026-12-28): the balance stays visible, nothing can be changed.
      if (!account.seller && !(await hasWithdrawnShop(account.supabase))) redirect('/konto/einstellungen/persoenliche-daten')
      const loaded = await readOwnShop(account.supabase)
      if (loaded.kind === 'gesperrt') {
        return (
          <PaymentsArea>
            <LockedPayouts />
          </PaymentsArea>
        )
      }
      if (loaded.kind !== 'ok') {
        return (
          <PaymentsArea>
            <p className="text-base text-pebble">Deine Auszahlungen sind gerade nicht verfügbar.</p>
          </PaymentsArea>
        )
      }
      return (
        <EditorProvider shop={loaded.shop} today={loaded.today}>
          <PaymentsArea>
            <PayoutsSection framed={false} />
          </PaymentsArea>
        </EditorProvider>
      )
    }
  }
}
