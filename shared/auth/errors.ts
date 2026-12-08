/**
 * PROJ-2: Turns Supabase Auth errors into German messages for people.
 * Never reveals whether an e-mail address has an account.
 */

type AuthErrorLike =
  | { code?: string | null; message?: string | null; status?: number | null; name?: string | null }
  | null
  | undefined

export const GENERIC_ERROR = 'Das hat leider nicht geklappt. Bitte versuche es gleich noch einmal.'
export const NETWORK_ERROR = 'Keine Internetverbindung. Bitte prüfe dein Netz und versuche es erneut.'

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-Mail oder Passwort ist falsch.',
  email_not_confirmed: 'Bitte bestätige zuerst deine E-Mail-Adresse. Den Link haben wir dir per E-Mail geschickt.',
  over_request_rate_limit: 'Zu viele Versuche. Bitte warte ein paar Minuten und versuche es dann erneut.',
  over_email_send_rate_limit: 'Wir haben gerade schon eine E-Mail verschickt. Bitte warte ein paar Minuten, bevor du eine neue anforderst.',
  weak_password: 'Dieses Passwort ist zu unsicher. Bitte wähle ein längeres oder weniger gebräuchliches Passwort.',
  same_password: 'Das neue Passwort muss sich vom bisherigen unterscheiden.',
  mfa_verification_failed: 'Der Code stimmt nicht. Bitte gib den aktuellen Code aus deiner Authenticator-App ein.',
  mfa_challenge_expired: 'Der Code ist abgelaufen. Bitte gib den aktuellen Code ein.',
  otp_expired: 'Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.',
  email_exists: 'Diese E-Mail-Adresse kann nicht verwendet werden. Bitte wähle eine andere.',
  email_address_invalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  reauthentication_needed: 'Bitte melde dich zur Sicherheit erneut an und versuche es dann noch einmal.',
  session_expired: 'Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.',
  signup_disabled: 'Registrierungen sind gerade nicht möglich. Bitte versuche es später erneut.',
}

export function authErrorMessage(error: AuthErrorLike): string {
  if (!error) return GENERIC_ERROR
  // supabase-js reports a failed request (no network) as a retryable fetch error
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return NETWORK_ERROR
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code]
  if (error.status === 429) return MESSAGES.over_request_rate_limit
  return GENERIC_ERROR
}
