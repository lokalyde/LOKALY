import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({}) }))

import { fromRow, storagePath, toApplicationError, toColumns } from './store'

describe('Antrag ↔ Datenbank', () => {
  it('übernimmt nur änderbare Angaben, nie Status oder Kennung', () => {
    expect(
      toColumns({ businessName: 'Laden', acceptedTerms: true, status: 'freigegeben', id: 'x', submittedAt: 'now', files: [] }),
    ).toEqual({ business_name: 'Laden', accepted_terms: true })
  })

  it('liest einen Datensatz samt Dateien und Vorschauen', () => {
    const a = fromRow(
      {
        id: 'a1', status: 'entwurf', business_name: 'Laden', owner_first_name: '', owner_last_name: '', street: '',
        house_number: '', postal_code: '', city: '', phone: '', highlights: ['bio'], opening_hours: null,
        opening_hours_note: '', main_craft: '', extra_crafts: [], other_craft: '', story: '', website: '', instagram: '',
        confirmed_own_production: false, accepted_terms: false, visited_steps: [], updated_at: '2026-12-10',
        submitted_at: null, review_question: null, rejection_reason: null,
        seller_application_files: [
          { id: 'f2', kind: 'nachweis', storage_path: 'u/b.pdf', file_name: 'b.pdf', size_bytes: 9, mime_type: 'application/pdf', created_at: '2026-12-10T10:01' },
          { id: 'f1', kind: 'foto', storage_path: 'u/a.jpg', file_name: 'a.jpg', size_bytes: 5, mime_type: 'image/jpeg', created_at: '2026-12-10T10:00' },
        ],
      },
      { 'u/a.jpg': 'https://signed' },
    )
    expect(a.businessName).toBe('Laden')
    expect(a.files.map((f) => [f.id, f.previewUrl])).toEqual([['f1', 'https://signed'], ['f2', null]])
  })

  it('legt Dateien flach im Konto-Ordner ab', () => {
    expect(storagePath('user-1', 'abcdef123456', 'foto', 'image/jpeg', 'id9')).toBe('user-1/antrag-abcdef12-foto-id9.jpg')
    expect(storagePath('user-1', 'abcdef123456', 'nachweis', 'application/pdf', 'id9')).toMatch(/^user-1\/[^/]+\.pdf$/)
  })

  it('übersetzt Meldungen der Datenbank', () => {
    expect(toApplicationError({ message: 'incomplete', details: 'fotos,nachweis' }).message).toBe('Es fehlt noch: Fotos, Gewerbeanmeldung.')
    expect(toApplicationError({ message: 'email_unconfirmed' }).message).toMatch(/E-Mail-Adresse/)
    expect(toApplicationError({ message: 'new row violates check', code: '23514' }).message).toMatch(/ungültig/)
    expect(toApplicationError(null).message).toMatch(/Verbindung/)
  })
})
