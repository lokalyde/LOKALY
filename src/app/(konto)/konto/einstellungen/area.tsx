import { redirect } from 'next/navigation'
import type { SettingsAreaId } from '@shared/account/settings-areas'
import { PaymentsArea, PersonalArea, SecurityArea } from '@/components/account/areas'
import { EditorProvider } from '@/components/shop-editor/editor-provider'
import { PayoutsSection } from '@/components/shop-editor/payouts-section'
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
      // Only sellers with a shop (also while locked: the balance stays visible).
      if (!account.seller) redirect('/konto/einstellungen/persoenliche-daten')
      const loaded = await readOwnShop(account.supabase)
      if (loaded.kind !== 'ok') {
        return (
          <PaymentsArea>
            <p className="text-base text-pebble">
              {loaded.kind === 'gesperrt'
                ? 'Dein Laden ist gesperrt. Dein Guthaben zahlt Stripe trotzdem wie gewohnt aus. Bei Fragen schreib uns.'
                : 'Deine Auszahlungen sind gerade nicht verfügbar.'}
            </p>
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
