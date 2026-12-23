import { z } from 'zod'

// Messages are translation keys; TextField translates them.
export const requiredText = z.string().trim().min(1, 'validation.required')

export const email = requiredText.pipe(z.email('validation.email'))

// Same rule as the API: printable ASCII, 8 to 72 characters (inputs limit the maximum)
export const newPassword = z
  .string()
  .min(8, 'validation.passwordMin')
  .regex(/^[ -~]*$/, 'validation.passwordChars')
