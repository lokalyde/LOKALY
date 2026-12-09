/**
 * PROJ-3: Files that tell phones which links of this website the LOKALY app may open
 * (only the e-mail links /auth/bestaetigen – everything else stays in the browser).
 *
 * Values come from the hosting environment (not secret, but only known once the
 * Apple developer account / the Android signing key exist):
 *   APPLE_TEAM_ID                 e.g. "AB12CD34EF"
 *   ANDROID_CERT_FINGERPRINTS     SHA-256 fingerprints of the app signing key(s), comma-separated
 * Without them the files answer 404 and the links simply open the website.
 */

export const APP_IDS = ['de.lokaly.app', 'de.lokaly.app.test'] as const
export const APP_LINK_PATH = '/auth/bestaetigen'

const TEAM_ID = /^[A-Z0-9]{10}$/
const FINGERPRINT = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/

export function appleAppSiteAssociation(teamId: string | undefined) {
  const team = teamId?.trim()
  if (!team || !TEAM_ID.test(team)) return null
  return {
    applinks: {
      details: [
        {
          appIDs: APP_IDS.map((id) => `${team}.${id}`),
          components: [{ '/': `${APP_LINK_PATH}*`, comment: 'E-Mail-Links (Bestätigung, Passwort, E-Mail-Änderung)' }],
        },
      ],
    },
  }
}

export function assetLinks(fingerprints: string | undefined) {
  const list = (fingerprints ?? '')
    .split(',')
    .map((f) => f.trim().toUpperCase())
    .filter((f) => FINGERPRINT.test(f))
  if (!list.length) return null
  return APP_IDS.map((packageName) => ({
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: packageName, sha256_cert_fingerprints: list },
  }))
}
