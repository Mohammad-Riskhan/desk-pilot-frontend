import type { ComponentProps } from 'react'
import { controlClass, Field, type FieldProps } from './field'

interface SelectFieldProps extends FieldProps, ComponentProps<'select'> {
  options: { value: string; label: string }[]
  /** Shown while nothing is chosen */
  placeholder?: string
}

export function SelectField({ label, hint, error, options, placeholder, ...props }: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <select {...control} className={controlClass} {...props}>
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
