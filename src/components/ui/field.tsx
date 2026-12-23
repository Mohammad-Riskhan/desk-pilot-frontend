import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

export interface FieldProps {
  label: string
  hint?: string
  /** Translation key, as set by the Zod schemas */
  error?: string
}

interface ControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

export const controlClass =
  'min-h-11 w-full rounded-md border border-field bg-surface px-3 py-2 aria-invalid:border-danger'

/** Label, hint and error message around one form control. */
export function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const { t } = useTranslation()
  const id = useId()
  const note = error ? t(error) : hint
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby': note ? `${id}-note` : undefined,
      })}
      {note && (
        <p id={`${id}-note`} className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>
          {note}
        </p>
      )}
    </div>
  )
}
