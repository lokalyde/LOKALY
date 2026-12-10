import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ChangePasswordForm } from '@/components/account/change-password-form'
import { DeleteAccountDialog } from '@/components/account/delete-account-dialog'
import { EmailChangeForm } from '@/components/account/email-change-form'
import { MfaSettings } from '@/components/account/mfa-settings'
import { SettingsSection } from '@/components/account/settings-section'
import { FirstNameForm } from '@/components/auth/first-name-form'
import { SellerApplicationCard } from '@/components/seller-application/account-card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { getOwnFirstName } from '@/lib/auth/profile'
import { isAdmin, rolesFromClaims } from '@shared/auth/roles'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Kontoeinstellungen · LOKALY' }

const PROVIDER_NAMES: Record<string, string> = { email: 'E-Mail und Passwort', apple: 'Apple', google: 'Google' }

export default async function AccountSettingsPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email: emailStatus } = await searchParams
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const user = userData.user
  if (!user) redirect('/anmelden?weiter=/konto/einstellungen')

  const { data: claimsData } = await supabase.auth.getClaims()
  const admin = isAdmin(claimsData?.claims)
  const firstName = await getOwnFirstName(supabase, user.id)
  const factor = user.factors?.find((f) => f.factor_type === 'totp' && f.status === 'verified') ?? null
  const providers = Array.from(new Set((user.identities ?? []).map((i) => i.provider)))
  const hasPassword = providers.includes('email')

  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-4 py-8 md:py-12">
      <h1 className="text-[28px] font-bold leading-tight text-ink">Kontoeinstellungen</h1>

      {emailStatus === 'bestaetigt' && (
        <Alert role="status">
          <AlertDescription>Danke! Deine E-Mail-Adresse ist bestätigt.</AlertDescription>
        </Alert>
      )}

      <SettingsSection title="Persönliches">
        <FirstNameForm defaultValue={firstName ?? ''} />
      </SettingsSection>

      <SettingsSection title="E-Mail-Adresse" description="An diese Adresse schicken wir Bestellbestätigungen und Abholcodes.">
        <EmailChangeForm currentEmail={user.email ?? ''} />
      </SettingsSection>

      <SettingsSection title="Passwort">
        {hasPassword ? (
          <ChangePasswordForm />
        ) : (
          <p className="text-sm text-pebble">
            Du meldest dich mit {providers.map((p) => PROVIDER_NAMES[p] ?? p).join(' oder ')} an und brauchst kein Passwort.
          </p>
        )}
      </SettingsSection>

      <SettingsSection title="Verbundene Anmeldungen">
        <ul className="space-y-1 text-sm text-ink">
          {providers.map((p) => (
            <li key={p}>{PROVIDER_NAMES[p] ?? p}</li>
          ))}
        </ul>
      </SettingsSection>

      <SettingsSection title="Verkäufer:in werden" id="verkaeufer">
        <SellerApplicationCard userId={user.id} isMerchant={rolesFromClaims(claimsData?.claims).includes('merchant')} />
      </SettingsSection>

      <SettingsSection title="Zwei-Faktor-Anmeldung" id="zwei-faktor">
        <MfaSettings factorId={factor?.id ?? null} isAdmin={admin} />
      </SettingsSection>

      <SettingsSection title="Konto löschen">
        <DeleteAccountDialog hasPassword={hasPassword} isAdmin={admin} />
      </SettingsSection>
    </main>
  )
}
