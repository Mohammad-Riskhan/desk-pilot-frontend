import { useId, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

interface TextFieldProps extends ComponentProps<'input'> {
  label: string
  hint?: string
  /** Translation key, as set by the Zod schemas */
  error?: string
}

export function TextField({ label, hint, error, className, ...props }: TextFieldProps) {
  const { t } = useTranslation()
  const id = useId()
  const note = error ? t(error) : hint

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className={cn(
          'min-h-11 w-full rounded-md border border-field bg-surface px-3 py-2 aria-invalid:border-danger',
          className,
        )}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>
          {note}
        </p>
      )}
    </div>
  )
}
