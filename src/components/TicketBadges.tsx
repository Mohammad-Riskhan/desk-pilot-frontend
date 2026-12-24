import { useTranslation } from 'react-i18next'
import type { Priority, TicketStatus } from '@/api/types'
import { cn } from '@/lib/utils'

const badge = 'inline-block rounded-full px-2.5 py-0.5 text-sm font-medium'

const statusColors: Record<TicketStatus, string> = {
  NEW: 'bg-blue-100 text-blue-900',
  OPEN: 'bg-blue-100 text-blue-900',
  IN_PROGRESS: 'bg-brand-soft text-brand-strong',
  WAITING_ON_CUSTOMER: 'bg-amber-100 text-amber-900',
  RESOLVED: 'bg-slate-200 text-slate-800',
  CLOSED: 'bg-slate-200 text-slate-800',
}

const priorityColors: Record<Priority, string> = {
  LOW: 'text-muted',
  MEDIUM: 'text-ink',
  HIGH: 'text-amber-800',
  URGENT: 'text-danger',
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  const { t } = useTranslation()
  return <span className={cn(badge, statusColors[status])}>{t(`status.${status}`)}</span>
}

export function PriorityLabel({ priority }: { priority: Priority }) {
  const { t } = useTranslation()
  return (
    <span className={cn('text-sm font-semibold', priorityColors[priority])}>
      {t(`priority.${priority}`)}
    </span>
  )
}

/** The AI found that the customer sounds angry. Staff only. */
export function UnhappyBadge() {
  const { t } = useTranslation()
  return <span className={cn(badge, 'bg-amber-100 text-amber-900')}>{t('ai.unhappy')}</span>
}
