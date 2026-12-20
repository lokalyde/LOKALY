// PROJ-5/PROJ-6: Mail texts for the e-mail outbox (LOKALY design, same frame as supabase/templates).
// Pure functions: used by the Edge Function "send-emails" and tested with Vitest.

export type TemplateName =
  | 'antrag_eingegangen'
  | 'entwurf_wird_geloescht'
  // PROJ-6: decisions of the review
  | 'verkaeufer_freigegeben'
  | 'antrag_rueckfrage'
  | 'antrag_abgelehnt'
  | 'freigabe_entzogen'
  | 'wieder_freigeschaltet'
  // PROJ-9: payouts (Stripe Connect)
  | 'payout_braucht_etwas'
  | 'payout_zahlungen_gestoppt'
  | 'payout_auszahlungen_pausiert'
  | 'payout_fehlgeschlagen'
  | 'payout_bankkonto_geaendert'

export interface RenderedMail {
  subject: string
  html: string
}

const SITE = { test: 'https://test.lokaly.de', live: 'https://lokaly.de' } as const

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    // Brevo replaces {{ … }} placeholders; user text must never trigger that.
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;')
}

/** A personal text by an admin: escaped, line breaks kept, set off as a quote. */
function quote(text: unknown): string {
  const value = String(text ?? '').trim()
  if (!value) return ''
  return `<br /><br /><span style="display:block;border-left:3px solid #00626d;padding:4px 0 4px 12px;color:#222222;">${escapeHtml(value).replace(/\r?\n/g, '<br />')}</span>`
}

function germanDate(iso: unknown): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''))
  return match ? `${Number(match[3])}.${Number(match[2])}.${match[1]}` : ''
}

function euro(cents: unknown): string {
  const value = Number(cents)
  if (!Number.isFinite(value)) return ''
  return `${(value / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
}

function frame(title: string, body: string, button: { label: string; href: string }, footnote: string): string {
  return `<!DOCTYPE html>
<html lang="de">
  <head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(title)}</title></head>
  <body style="margin:0;padding:0;background:#f7f7f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#222222;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f7;padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;padding:40px 32px;">
          <tr><td style="font-size:22px;font-weight:700;letter-spacing:-0.02em;color:#00626d;padding-bottom:24px;">LOKALY</td></tr>
          <tr><td style="font-size:22px;font-weight:700;line-height:1.3;padding-bottom:16px;">${escapeHtml(title)}</td></tr>
          <tr><td style="font-size:16px;line-height:1.5;padding-bottom:24px;">${body}</td></tr>
          <tr><td style="padding-bottom:24px;">
            <a href="${button.href}" style="display:inline-block;background:#00626d;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:14px 24px;border-radius:8px;">${escapeHtml(button.label)}</a>
          </td></tr>
          <tr><td style="font-size:13px;line-height:1.5;color:#6a6a6a;border-top:1px solid #ebebeb;padding-top:16px;">${footnote}</td></tr>
        </table>
        <p style="font-size:12px;color:#6a6a6a;margin:16px 0 0;">LOKALY · Der Marktplatz für lokale Hersteller in Lübeck und Ostholstein</p>
      </td></tr>
    </table>
  </body>
</html>`
}

export function renderMail(template: TemplateName, payload: Record<string, unknown>, environment: 'test' | 'live'): RenderedMail {
  const site = SITE[environment]
  const hello = payload.first_name ? `Hallo ${escapeHtml(payload.first_name)},` : 'Hallo,'
  const shop = escapeHtml(payload.business_name || 'deinen Laden')
  const payoutsButton = { label: 'Zu deinen Auszahlungen', href: `${site}/konto/laden/auszahlungen` }
  const payoutsFootnote = 'Du hast diese E-Mail bekommen, weil du auf LOKALY als Verkäufer:in Auszahlungen über Stripe eingerichtet hast.'
  switch (template) {
    case 'antrag_eingegangen':
      return {
        subject: 'Danke für deinen Antrag bei LOKALY',
        html: frame(
          'Wir haben deinen Antrag erhalten',
          `${hello}<br /><br />danke, dass du mit „${shop}“ bei LOKALY verkaufen möchtest! Wir schauen uns deinen Antrag jetzt an und melden uns meist innerhalb von 3 Werktagen bei dir.<br /><br />Bis dahin kannst du den Stand jederzeit in deinem Konto sehen.`,
          { label: 'Antrag ansehen', href: `${site}/verkaeufer-werden/antrag/status` },
          'Du hast diese E-Mail bekommen, weil du über dein LOKALY-Konto einen Antrag als Verkäufer:in gestellt hast.',
        ),
      }
    case 'entwurf_wird_geloescht': {
      const date = germanDate(payload.delete_on)
      return {
        subject: 'Dein Antrag bei LOKALY wird bald gelöscht',
        html: frame(
          'Möchtest du weitermachen?',
          `Hallo,<br /><br />du hast vor einer Weile angefangen, „${shop}“ bei LOKALY anzumelden, den Antrag aber noch nicht abgeschickt. Damit wir keine Daten unnötig aufbewahren, löschen wir den Entwurf${date ? ` am ${date}` : ' in 14 Tagen'}.<br /><br />Wenn du weitermachen möchtest, öffne einfach deinen Antrag. Dann bleibt er erhalten.`,
          { label: 'Antrag weiter ausfüllen', href: `${site}/verkaeufer-werden/antrag` },
          'Du musst nichts tun, wenn du nicht mehr verkaufen möchtest. Der Entwurf wird dann mit allen Dateien gelöscht.',
        ),
      }
    }
    case 'verkaeufer_freigegeben':
      return {
        subject: 'Willkommen bei LOKALY – du bist freigegeben',
        html: frame(
          'Du bist freigegeben!',
          `${hello}<br /><br />wir freuen uns sehr: „${shop}“ ist ab jetzt Teil von LOKALY. Aus deinem Antrag haben wir schon einen Entwurf deiner Ladenseite angelegt. Du musst also nichts doppelt eingeben.<br /><br />Als Nächstes richtest du deine Ladenseite ein. Sichtbar wird sie erst, wenn du sie selbst veröffentlichst.`,
          { label: 'Ladenseite einrichten', href: `${site}/konto/einstellungen#verkaeufer` },
          'Du hast diese E-Mail bekommen, weil wir deinen Antrag als Verkäufer:in bei LOKALY geprüft haben.',
        ),
      }
    case 'antrag_rueckfrage':
      return {
        subject: 'Eine Rückfrage zu deinem Antrag bei LOKALY',
        html: frame(
          'Wir haben eine Rückfrage',
          `${hello}<br /><br />danke für deinen Antrag für „${shop}“. Bevor wir entscheiden können, brauchen wir noch etwas von dir:${quote(payload.text)}<br /><br />Ergänze deine Angaben im Antrag und sende ihn danach erneut ab.`,
          { label: 'Antrag ergänzen', href: `${site}/verkaeufer-werden/antrag` },
          'Du hast diese E-Mail bekommen, weil du über dein LOKALY-Konto einen Antrag als Verkäufer:in gestellt hast.',
        ),
      }
    case 'antrag_abgelehnt':
      return {
        subject: 'Dein Antrag bei LOKALY',
        html: frame(
          'Leider können wir deinen Antrag nicht freigeben',
          `${hello}<br /><br />danke für dein Interesse an LOKALY und die Zeit, die du in den Antrag für „${shop}“ gesteckt hast. Wir haben ihn sorgfältig geprüft und können ihn leider nicht freigeben:${quote(payload.text)}<br /><br />Wenn sich etwas ändert, kannst du jederzeit einen neuen Antrag stellen. Deine Angaben bleiben dafür 30 Tage erhalten.`,
          { label: 'Antrag ansehen', href: `${site}/verkaeufer-werden/antrag/status` },
          'Du hast diese E-Mail bekommen, weil du über dein LOKALY-Konto einen Antrag als Verkäufer:in gestellt hast.',
        ),
      }
    case 'freigabe_entzogen':
      return {
        subject: 'Deine Freigabe bei LOKALY wurde aufgehoben',
        html: frame(
          'Dein Laden ist vorerst nicht sichtbar',
          `${hello}<br /><br />wir haben die Freigabe für „${shop}“ aufgehoben. Dein Laden ist ab sofort nicht mehr auf LOKALY zu sehen. Laufende Bestellungen bleiben erhalten, wir melden uns dazu bei dir.${quote(payload.text)}<br /><br />Wenn du Fragen hast, antworte uns gern über das Kontaktformular.`,
          { label: 'Zu deinem Konto', href: `${site}/konto/einstellungen` },
          'Du hast diese E-Mail bekommen, weil du auf LOKALY als Verkäufer:in eingetragen bist.',
        ),
      }
    case 'wieder_freigeschaltet':
      return {
        subject: 'Du bist bei LOKALY wieder freigeschaltet',
        html: frame(
          'Willkommen zurück!',
          `${hello}<br /><br />„${shop}“ ist wieder freigeschaltet. Deine Ladenseite ist im selben Zustand wie vorher: War sie veröffentlicht, ist sie jetzt wieder sichtbar.`,
          { label: 'Zu deinem Konto', href: `${site}/konto/einstellungen#verkaeufer` },
          'Du hast diese E-Mail bekommen, weil du auf LOKALY als Verkäufer:in eingetragen bist.',
        ),
      }
    case 'payout_braucht_etwas': {
      const date = germanDate(payload.deadline)
      return {
        subject: 'Stripe braucht noch etwas von dir',
        html: frame(
          'Bitte ergänze deine Angaben',
          `${hello}<br /><br />Stripe, unser Partner für Zahlungen, braucht für „${shop}“ noch eine Angabe von dir${date ? `, bitte bis zum ${date}` : ''}. Dein Laden verkauft weiter wie bisher.<br /><br />Es dauert meist nur ein paar Minuten. Wenn die Angabe fehlt, kann Stripe Zahlungen später anhalten.`,
          payoutsButton,
          payoutsFootnote,
        ),
      }
    }
    case 'payout_zahlungen_gestoppt':
      return {
        subject: 'Dein Laden kann gerade nicht verkaufen',
        html: frame(
          'Stripe hat Zahlungen angehalten',
          `${hello}<br /><br />Stripe, unser Partner für Zahlungen, nimmt für „${shop}“ gerade keine Zahlungen an. Deine Ladenseite bleibt sichtbar, aber Kund:innen können im Moment nichts bei dir kaufen.<br /><br />Unter „Auszahlungen“ siehst du, was Stripe von dir braucht. Sobald alles da ist, geht es automatisch weiter.`,
          payoutsButton,
          payoutsFootnote,
        ),
      }
    case 'payout_auszahlungen_pausiert':
      return {
        subject: 'Deine Auszahlungen sind pausiert',
        html: frame(
          'Auszahlungen pausiert',
          `${hello}<br /><br />Stripe zahlt dein Guthaben für „${shop}“ gerade nicht auf dein Bankkonto aus. Du kannst weiter verkaufen, dein Geld bleibt sicher bei Stripe.<br /><br />Unter „Auszahlungen“ siehst du, was fehlt. Danach wird alles nachgezahlt.`,
          payoutsButton,
          payoutsFootnote,
        ),
      }
    case 'payout_fehlgeschlagen': {
      const amount = euro(payload.amount_cents)
      return {
        subject: 'Eine Auszahlung hat nicht geklappt',
        html: frame(
          'Auszahlung fehlgeschlagen',
          `${hello}<br /><br />eine Auszahlung${amount ? ` über ${amount}` : ''} für „${shop}“ konnte nicht auf dein Bankkonto überwiesen werden. Meist stimmt die IBAN nicht oder das Konto ist geschlossen.<br /><br />Das Geld ist nicht verloren: Es liegt wieder in deinem Guthaben. Prüfe bitte dein Bankkonto unter „Auszahlungen“.`,
          payoutsButton,
          payoutsFootnote,
        ),
      }
    }
    case 'payout_bankkonto_geaendert': {
      const last4 = String(payload.last4 ?? '').replace(/\D/g, '').slice(-4)
      return {
        subject: 'Dein Bankkonto für Auszahlungen wurde geändert',
        html: frame(
          'Neues Bankkonto für Auszahlungen',
          `${hello}<br /><br />dein Bankkonto für Auszahlungen von „${shop}“ wurde geändert${last4 ? `. Es endet jetzt auf ${last4}` : ''}.<br /><br />Warst du das nicht? Schreib uns bitte sofort über das Kontaktformular.`,
          payoutsButton,
          'Aus Sicherheitsgründen informieren wir dich bei jeder Änderung deines Bankkontos.',
        ),
      }
    }
  }
}
