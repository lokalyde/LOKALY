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
})
