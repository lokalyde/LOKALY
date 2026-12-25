import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL_HIGHLIGHTS, CRAFTS } from './lists'

// The database holds the same lists (migration 20261210120000); both must stay in step.
const sql = readFileSync(resolve(__dirname, '../../supabase/migrations/20261210120000_seller_applications.sql'), 'utf8')
// Highlights switched off later (migration 20261223100000) stay in the first list.
const RETIRED = ['barrierefrei']
const rows = (table: string) => {
  const block = sql.split(`insert into public.${table} (`)[1]?.split(';')[0] ?? ''
  return Array.from(block.matchAll(/\('([a-z0-9-]+)', '([^']+)'/g)).map((m) => ({ slug: m[1], name: m[2] }))
}

describe('Feste Listen', () => {
  it('Gewerke im Code und in der Datenbank sind gleich', () => {
    expect(rows('crafts')).toEqual(CRAFTS.map(({ slug, name }) => ({ slug, name })))
  })

  it('Highlights im Code und in der Datenbank sind gleich', () => {
    expect(rows('highlights').filter((r) => !RETIRED.includes(r.slug))).toEqual(ALL_HIGHLIGHTS.map(({ slug, name }) => ({ slug, name })))
  })
})
