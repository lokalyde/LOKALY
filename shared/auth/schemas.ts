import { z } from 'zod'

/**
 * PROJ-2: Shared input rules for all sign-in forms (browser AND server use these).
 * Messages are shown directly to people, so they are German and friendly.
 */

export const FIRST_NAME_MAX = 50
export const PASSWORD_MIN = 8
// Supabase stores passwords with bcrypt, which only uses the first 72 bytes.
export const PASSWORD_MAX = 72

export const firstNameSchema = z
  .string()
  .trim()
  .min(1, 'Bitte gib deinen Vornamen ein.')
  .max(FIRST_NAME_MAX, `Der Vorname darf höchstens ${FIRST_NAME_MAX} Zeichen lang sein.`)

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Bitte gib deine E-Mail-Adresse ein.')
  .pipe(z.email('Bitte gib eine gültige E-Mail-Adresse ein.'))

export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN, `Das Passwort muss mindestens ${PASSWORD_MIN} Zeichen lang sein.`)
  .refine((v) => new TextEncoder().encode(v).length <= PASSWORD_MAX, {
    message: `Das Passwort darf höchstens ${PASSWORD_MAX} Zeichen lang sein.`,
  })

const anyPasswordSchema = z.string().min(1, 'Bitte gib dein Passwort ein.')

export const signUpSchema = z.object({
  firstName: firstNameSchema,
  email: emailSchema,
  password: newPasswordSchema,
})

export const signInSchema = z.object({
  email: emailSchema,
  password: anyPasswordSchema,
})

export const emailOnlySchema = z.object({ email: emailSchema })

export const firstNameOnlySchema = z.object({ firstName: firstNameSchema })

export const setPasswordSchema = z.object({ password: newPasswordSchema })

export const changePasswordSchema = z
  .object({
    currentPassword: anyPasswordSchema,
    newPassword: newPasswordSchema,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    path: ['newPassword'],
    message: 'Das neue Passwort muss sich vom bisherigen unterscheiden.',
  })

export const totpCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Bitte gib den 6-stelligen Code aus deiner Authenticator-App ein.'),
})

/** Accounts with a password confirm with it; Apple/Google-only accounts confirm by a fresh sign-in (checked on the server). */
export const deleteAccountSchema = z.object({
  password: z.string().optional(),
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
