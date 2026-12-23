import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Alert({ tone, children }: { tone: 'danger' | 'info'; children: ReactNode }) {
  return (
    <p
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'rounded-md px-3 py-2',
        tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand-strong',
      )}
    >
      {children}
    </p>
  )
}
