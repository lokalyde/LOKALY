import { describe, expect, it } from 'vitest'
import { changePasswordSchema, signInSchema, signUpSchema, totpCodeSchema } from './schemas'

const firstMessage = (r: { success: boolean; error?: { issues: { message: string }[] } }) => r.error?.issues[0]?.message

describe('signUpSchema', () => {
  const valid = { firstName: 'Jana', email: 'jana@example.com', password: 'kaffee-am-hafen' }

  it('accepts valid input and trims name and e-mail', () => {
    const r = signUpSchema.safeParse({ ...valid, firstName: '  Jana ', email: ' jana@example.com ' })
    expect(r.success).toBe(true)
    expect(r.data).toEqual(valid)
  })

  it('requires a first name of at most 50 characters', () => {
    expect(firstMessage(signUpSchema.safeParse({ ...valid, firstName: '   ' }))).toBe('Bitte gib deinen Vornamen ein.')
    expect(firstMessage(signUpSchema.safeParse({ ...valid, firstName: 'x'.repeat(51) }))).toMatch(/höchstens 50/)
    expect(signUpSchema.safeParse({ ...valid, firstName: 'x'.repeat(50) }).success).toBe(true)
  })

  it('rejects invalid e-mail addresses in German', () => {
    expect(firstMessage(signUpSchema.safeParse({ ...valid, email: 'jana@' }))).toBe('Bitte gib eine gültige E-Mail-Adresse ein.')
    expect(firstMessage(signUpSchema.safeParse({ ...valid, email: '' }))).toBe('Bitte gib deine E-Mail-Adresse ein.')
  })

  it('needs at least 8 and at most 72 bytes of password', () => {
    expect(firstMessage(signUpSchema.safeParse({ ...valid, password: '1234567' }))).toMatch(/mindestens 8/)
    expect(signUpSchema.safeParse({ ...valid, password: '12345678' }).success).toBe(true)
    expect(firstMessage(signUpSchema.safeParse({ ...valid, password: 'ü'.repeat(37) }))).toMatch(/höchstens 72/)
  })
})

describe('signInSchema', () => {
  it('accepts any non-empty password (old accounts may have shorter ones)', () => {
    expect(signInSchema.safeParse({ email: 'a@b.de', password: 'x' }).success).toBe(true)
    expect(firstMessage(signInSchema.safeParse({ email: 'a@b.de', password: '' }))).toBe('Bitte gib dein Passwort ein.')
  })
})

describe('changePasswordSchema', () => {
  it('requires a different new password', () => {
    const r = changePasswordSchema.safeParse({ currentPassword: 'gleich-gleich', newPassword: 'gleich-gleich' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0].path).toEqual(['newPassword'])
  })
})

describe('totpCodeSchema', () => {
  it('accepts exactly six digits', () => {
    expect(totpCodeSchema.safeParse({ code: '123456' }).success).toBe(true)
    expect(totpCodeSchema.safeParse({ code: ' 123456 ' }).success).toBe(true)
    expect(totpCodeSchema.safeParse({ code: '12345' }).success).toBe(false)
    expect(totpCodeSchema.safeParse({ code: '12345a' }).success).toBe(false)
  })
})
