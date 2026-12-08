import { describe, expect, it } from 'vitest'
import { firstNameFromMetadata, isAdmin, rolesFromClaims } from './roles'

describe('rolesFromClaims', () => {
  it('reads known roles from app_metadata.roles', () => {
    expect(rolesFromClaims({ app_metadata: { roles: ['merchant', 'admin', 'superuser'] } })).toEqual(['merchant', 'admin'])
  })
  it('treats missing or malformed roles as customer', () => {
    expect(rolesFromClaims(null)).toEqual([])
    expect(rolesFromClaims({ app_metadata: { roles: 'admin' } })).toEqual([])
    expect(rolesFromClaims({ app_metadata: {} })).toEqual([])
  })
  it('detects admins', () => {
    expect(isAdmin({ app_metadata: { roles: ['admin'] } })).toBe(true)
    expect(isAdmin({ app_metadata: { roles: ['merchant'] } })).toBe(false)
  })
})

describe('firstNameFromMetadata', () => {
  it('prefers our own field, then Apple/Google names', () => {
    expect(firstNameFromMetadata({ first_name: 'Jana', given_name: 'J' })).toBe('Jana')
    expect(firstNameFromMetadata({ given_name: 'Tom' })).toBe('Tom')
    expect(firstNameFromMetadata({ full_name: 'Anna Maria Schulz' })).toBe('Anna')
    expect(firstNameFromMetadata({ name: 'Lars Petersen' })).toBe('Lars')
  })
  it('returns null when nothing usable is there', () => {
    expect(firstNameFromMetadata({ full_name: '  ' })).toBeNull()
    expect(firstNameFromMetadata(undefined)).toBeNull()
  })
  it('caps at 50 characters', () => {
    expect(firstNameFromMetadata({ first_name: 'x'.repeat(80) })).toHaveLength(50)
  })
})
