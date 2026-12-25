'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { ADMIN_MFA_NOTE, maskEmail, PAYMENT_TABS } from '@shared/account/settings-areas'
import { FirstNameForm } from '@/components/auth/first-name-form'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ChangePasswordForm } from './change-password-form'
import { DeleteAccountDialog } from './delete-account-dialog'
import { EmailChangeForm } from './email-change-form'
import { MfaSettings } from './mfa-settings'
import { AreaHeading, SettingRow, SettingRows } from './setting-rows'

const PROVIDER_NAMES: Record<string, string> = { email: 'E-Mail und Passwort', apple: 'Apple', google: 'Google' }

/** PROJ-53: "Persönliche Daten" – first name and e-mail address. */
export function PersonalArea({ firstName, email, pendingEmail, confirmed }: { firstName: string | null; email: string; pendingEmail: string | null; confirmed: boolean }) {
  const router = useRouter()
  const [sentTo, setSentTo] = React.useState<string | null>(pendingEmail)
  return (
    <>
      <AreaHeading title="Persönliche Daten" />
      {confirmed && (
        <Alert role="status" className="mb-6">
          <AlertDescription>Danke! Deine E-Mail-Adresse ist bestätigt.</AlertDescription>
        </Alert>
      )}
      <SettingRows>
        <SettingRow id="vorname" label="Vorname" value={firstName} action={firstName ? 'Bearbeiten' : 'Hinzufügen'} hint="So sprechen wir dich an. Als Verkäufer:in steht er auch auf deiner Ladenseite.">
          {({ done, onDirtyChange }) => (
            <FirstNameForm
              defaultValue={firstName ?? ''}
              onDirtyChange={onDirtyChange}
              onDone={() => {
                done()
                router.refresh()
              }}
            />
          )}
        </SettingRow>
        <SettingRow
          id="email"
          label="E-Mail-Adresse"
          value={
            <>
              {maskEmail(email)}
              {sentTo && <span className="mt-1 block text-ink">Bestätigung an {sentTo} ausstehend. Bis dahin gilt deine bisherige Adresse.</span>}
            </>
          }
          hint="An diese Adresse schicken wir Bestellbestätigungen und Abholcodes. Eine neue Adresse gilt erst, wenn du den Link darin bestätigt hast."
        >
          {({ done, onDirtyChange }) => (
            <EmailChangeForm
              currentEmail={email}
              onDirtyChange={onDirtyChange}
              onDone={(to) => {
                setSentTo(to)
                done()
              }}
            />
          )}
        </SettingRow>
      </SettingRows>
    </>
  )
}

/** PROJ-53: "Anmeldung & Sicherheit" – password, connected sign-ins, two-factor, delete account. */
export function SecurityArea({ hasPassword, providers, factorId, admin }: { hasPassword: boolean; providers: string[]; factorId: string | null; admin: boolean }) {
  const names = providers.map((p) => PROVIDER_NAMES[p] ?? p)
  return (
    <>
      <AreaHeading title="Anmeldung & Sicherheit" />
      <SettingRows>
        {hasPassword ? (
          <SettingRow id="passwort" label="Passwort" value="••••••••" action="Ändern" hint="Danach melden wir dich auf allen anderen Geräten ab.">
            {({ done, onDirtyChange }) => <ChangePasswordForm onDone={done} onDirtyChange={onDirtyChange} />}
          </SettingRow>
        ) : (
          <SettingRow id="passwort" label="Passwort" value={`Du meldest dich mit ${names.join(' oder ')} an und brauchst kein Passwort.`} />
        )}
        <SettingRow id="verbunden" label="Verbundene Anmeldungen" value={names.join(', ')} />
        <SettingRow
          id="zwei-faktor"
          label="Zwei-Faktor-Anmeldung"
          value={factorId ? 'Aktiv' : 'Nicht eingerichtet'}
          action={factorId ? 'Bearbeiten' : 'Loslegen'}
          note={admin ? ADMIN_MFA_NOTE : undefined}
          hint="Nach dem Passwort fragen wir einen Code aus einer Authenticator-App ab."
        >
          {() => <MfaSettings factorId={factorId} isAdmin={admin} />}
        </SettingRow>
        <li className="flex items-start justify-between gap-6 py-6">
          <div className="min-w-0">
            <h3 className="text-base text-ink">Konto löschen</h3>
            <p className="mt-1 text-sm text-pebble">Dein Konto und deine Daten werden dauerhaft gelöscht.</p>
          </div>
          <div className="shrink-0">
            <DeleteAccountDialog hasPassword={hasPassword} isAdmin={admin} />
          </div>
        </li>
      </SettingRows>
    </>
  )
}

/** PROJ-53: "Zahlungen & Auszahlungen" with tabs; for now only "Auszahlungen" (PROJ-9). */
export function PaymentsArea({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AreaHeading title="Zahlungen & Auszahlungen" />
      <div role="tablist" aria-label="Zahlungen & Auszahlungen" className="mb-8 flex gap-6 border-b border-linen">
        {PAYMENT_TABS.map((tab) => (
          <span key={tab.id} role="tab" aria-selected="true" className="-mb-px border-b-2 border-ink pb-3 text-base font-semibold text-ink">
            {tab.label}
          </span>
        ))}
      </div>
      <div role="tabpanel">{children}</div>
    </>
  )
}
