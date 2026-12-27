import { describe, expect, it } from 'vitest'
import { escapeHtml, renderMail } from './templates'

describe('Mail-Vorlagen', () => {
  it('bestätigt den Antrag mit Namen und Link zur passenden Umgebung', () => {
    const mail = renderMail('antrag_eingegangen', { first_name: 'Kim', business_name: 'Töpferei Meer' }, 'test')
    expect(mail.subject).toBe('Danke für deinen Antrag bei LOKALY')
    expect(mail.html).toContain('Hallo Kim,')
    expect(mail.html).toContain('„Töpferei Meer“')
    expect(mail.html).toContain('https://test.lokaly.de/verkaeufer-werden/antrag/status')
    expect(renderMail('antrag_eingegangen', {}, 'live').html).toContain('https://lokaly.de/verkaeufer-werden/antrag/status')
  })

  it('kündigt das Löschen alter Entwürfe mit Datum an', () => {
    const mail = renderMail('entwurf_wird_geloescht', { business_name: 'Laden', delete_on: '2027-06-03' }, 'live')
    expect(mail.html).toContain('am 3.6.2027')
  })

  it('maskiert Eingaben (HTML und Brevo-Platzhalter)', () => {
    expect(escapeHtml('<b>"x"</b> {{params.a}}')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt; &#123;&#123;params.a&#125;&#125;')
    const mail = renderMail('antrag_eingegangen', { business_name: '<script>' }, 'live')
    expect(mail.html).not.toContain('<script>')
  })

  it('PROJ-6/PROJ-52: Freigabe mit Link zu „Mein Laden“', () => {
    const mail = renderMail('verkaeufer_freigegeben', { first_name: 'Kim', business_name: 'Töpferei Meer' }, 'live')
    expect(mail.subject).toContain('freigegeben')
    expect(mail.html).toContain('Zu Mein Laden')
    expect(mail.html).toContain('https://lokaly.de/mein-laden')
    expect(mail.html).not.toContain('#verkaeufer')
  })

  it('PROJ-6: Rückfrage, Ablehnung und Entzug zeigen den persönlichen Text sicher an', () => {
    for (const template of ['antrag_rueckfrage', 'antrag_abgelehnt', 'freigabe_entzogen'] as const) {
      const mail = renderMail(template, { text: 'Zeile 1\n<b>Zeile 2</b> {{params.x}}' }, 'test')
      expect(mail.html).toContain('Zeile 1<br />&lt;b&gt;Zeile 2&lt;/b&gt; &#123;&#123;params.x&#125;&#125;')
      expect(mail.html).not.toContain('<b>Zeile 2</b>')
    }
    expect(renderMail('antrag_rueckfrage', { text: 'x' }, 'test').html).toContain('https://test.lokaly.de/verkaeufer-werden/antrag')
  })

  it('PROJ-6: Wieder freigeschaltet', () => {
    expect(renderMail('wieder_freigeschaltet', { business_name: 'Laden' }, 'live').subject).toContain('wieder freigeschaltet')
  })

  it('PROJ-9: Auszahlungs-Mails verlinken die Auszahlungen der passenden Umgebung', () => {
    for (const template of ['payout_braucht_etwas', 'payout_zahlungen_gestoppt', 'payout_auszahlungen_pausiert', 'payout_fehlgeschlagen', 'payout_bankkonto_geaendert'] as const) {
      const mail = renderMail(template, { first_name: 'Kim', business_name: 'Töpferei Meer' }, 'test')
      expect(mail.html).toContain('Hallo Kim,')
      expect(mail.html).toContain('„Töpferei Meer“')
      expect(mail.html).toContain('https://test.lokaly.de/konto/laden/auszahlungen')
    }
  })

  it('PROJ-9: Frist, Betrag und letzte vier Ziffern', () => {
    expect(renderMail('payout_braucht_etwas', { deadline: '2027-01-15T00:00:00+00:00' }, 'live').html).toContain('bis zum 15.1.2027')
    expect(renderMail('payout_fehlgeschlagen', { amount_cents: 123456 }, 'live').html).toContain('über 1.234,56 €')
    const bank = renderMail('payout_bankkonto_geaendert', { last4: '3000' }, 'live').html
    expect(bank).toContain('endet jetzt auf 3000')
    expect(bank).toContain('Warst du das nicht? Schreib uns')
    expect(renderMail('payout_bankkonto_geaendert', { last4: '<b>12' }, 'live').html).not.toContain('<b>12')
  })
})
