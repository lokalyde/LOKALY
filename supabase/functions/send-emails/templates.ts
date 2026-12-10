// PROJ-5: Mail texts for the e-mail outbox (LOKALY design, same frame as supabase/templates).
// Pure functions: used by the Edge Function "send-emails" and tested with Vitest.

export type TemplateName = 'antrag_eingegangen' | 'entwurf_wird_geloescht'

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

function germanDate(iso: unknown): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''))
  return match ? `${Number(match[3])}.${Number(match[2])}.${match[1]}` : ''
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
  }
}
