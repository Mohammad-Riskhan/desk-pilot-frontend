import { useTranslation } from 'react-i18next'
import type { SlaInfo } from '@/api/types'
import { useFormatDuration, useNow } from '@/lib/format'
import { cn } from '@/lib/utils'

/** The time left before a deadline, or how late it is. */
export function TimeLeft({ dueAt, paused }: { dueAt: string; paused: boolean }) {
  const { t } = useTranslation()
  const formatDuration = useFormatDuration()
  const left = new Date(dueAt).getTime() - useNow()
  if (paused) return <span className="text-sm text-muted">{t('sla.paused')}</span>
  return (
    <span className={cn('text-sm', left < 0 ? 'font-semibold text-danger' : 'text-muted')}>
      {t(left < 0 ? 'sla.overdue' : 'sla.dueIn', { time: formatDuration(Math.abs(left)) })}
    </span>
  )
}

/** The next deadline of an open ticket. */
export function NextDeadline({ sla }: { sla: SlaInfo }) {
  if (sla.resolvedAt) return null
  return (
    <TimeLeft
      dueAt={sla.firstRespondedAt ? sla.resolutionDueAt : sla.firstResponseDueAt}
      paused={sla.paused}
    />
  )
}

export function EscalatedBadge() {
  const { t } = useTranslation()
  return (
    <span className="inline-block rounded-full bg-danger-soft px-2.5 py-0.5 text-sm font-medium text-danger">
      {t('tickets.escalated')}
    </span>
  )
}
