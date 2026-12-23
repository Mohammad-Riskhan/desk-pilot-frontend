import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { controlClass, Field, type FieldProps } from './field'

export function TextField({
  label,
  hint,
  error,
  className,
  ...props
}: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <input {...control} className={cn(controlClass, className)} {...props} />}
    </Field>
  )
}

export function TextAreaField({
  label,
  hint,
  error,
  className,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <textarea {...control} className={cn(controlClass, className)} {...props} />}
    </Field>
  )
}
