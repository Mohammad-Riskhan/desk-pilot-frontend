import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { errorKeys } from '@/api/axios'
import { useMe } from '@/api/hooks/useAuth'
import { useAgents, useChangeTicket } from '@/api/hooks/useTickets'
import type { TicketChange } from '@/api/tickets'
import { priorities, type Priority, type TicketDetail, type TicketStatus } from '@/api/types'
import { TimeLeft } from '@/components/SlaBadges'
import { Stars } from '@/components/Stars'
import { PriorityLabel } from '@/components/TicketBadges'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { SelectField } from '@/components/ui/select-field'
import { useFormatTime } from '@/lib/format'

/** Button text for each status that a user can choose, by role. */
const staffLabels: Partial<Record<TicketStatus, string>> = {
  IN_PROGRESS: 'tickets.toInProgress',
  WAITING_ON_CUSTOMER: 'tickets.toWaiting',
  RESOLVED: 'tickets.toResolved',
}
const customerLabels: Partial<Record<TicketStatus, string>> = {
  CLOSED: 'tickets.close',
  IN_PROGRESS: 'tickets.reopen',
}

export function TicketDetails({ detail }: { detail: TicketDetail }) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  const { data: user } = useMe()
  const { ticket, actions, assigneeId, rating } = detail
  const change = useChangeTicket(ticket.id)
  const send = (value: TicketChange) => change.mutate(value)

  // A fixed order, because the API sends the statuses as a set
  const labels = Object.entries(user?.role === 'CUSTOMER' ? customerLabels : staffLabels)
  const statusButtons = labels.filter(([status]) => actions.statuses.includes(status as TicketStatus))

  return (
    <section
      aria-label={t('tickets.details')}
      className="grid gap-4 rounded-lg border border-line bg-surface p-4"
    >
      {change.isError && <Alert tone="danger">{t(errorKeys(change.error))}</Alert>}

      {(actions.take || statusButtons.length > 0) && (
        <div className="grid gap-2">
          {actions.take && (
            <Button disabled={change.isPending} onClick={() => send({ type: 'take' })}>
              {t('tickets.take')}
            </Button>
          )}
          {statusButtons.map(([status, labelKey]) => (
            <Button
              key={status}
              variant="outline"
              disabled={change.isPending}
              onClick={() => send({ type: 'status', status: status as TicketStatus })}
            >
              {t(labelKey)}
            </Button>
          ))}
        </div>
      )}

      {actions.changePriority && (
        <SelectField
          label={t('tickets.priority')}
          value={ticket.priority}
          disabled={change.isPending}
          options={priorities.map((value) => ({ value, label: t(`priority.${value}`) }))}
          onChange={(event) => send({ type: 'priority', priority: event.target.value as Priority })}
        />
      )}
      {actions.assign && (
        <AssigneeSelect
          assigneeId={assigneeId}
          assigneeName={ticket.assigneeName}
          disabled={change.isPending}
          onChange={(agentId) => send({ type: 'assignee', agentId })}
        />
      )}

      <dl className="grid gap-3">
        {!actions.changePriority && (
          <Item label={t('tickets.priority')}>
            <PriorityLabel priority={ticket.priority} />
          </Item>
        )}
        {!actions.assign && (
          <Item label={t('tickets.assignee')}>{ticket.assigneeName ?? t('tickets.unassigned')}</Item>
        )}
        {ticket.sla && (
          <>
            <Item label={t('sla.firstResponse')}>
              <Deadline
                dueAt={ticket.sla.firstResponseDueAt}
                doneAt={ticket.sla.firstRespondedAt}
                finished={!!ticket.sla.resolvedAt}
                paused={ticket.sla.paused}
              />
            </Item>
            <Item label={t('sla.resolution')}>
              <Deadline
                dueAt={ticket.sla.resolutionDueAt}
                doneAt={ticket.sla.resolvedAt}
                paused={ticket.sla.paused}
              />
            </Item>
          </>
        )}
        {rating && (
          <Item label={t('rating.label')}>
            <Stars count={rating.stars} />
            {rating.comment && <p className="whitespace-pre-wrap">{rating.comment}</p>}
          </Item>
        )}
        <Item label={t('tickets.customer')}>{ticket.customerName}</Item>
        <Item label={t('tickets.category')}>{ticket.categoryName}</Item>
        <Item label={t('tickets.created')}>{formatTime(ticket.createdAt)}</Item>
        <Item label={t('tickets.updated')}>{formatTime(ticket.updatedAt)}</Item>
      </dl>
    </section>
  )
}

function Deadline({
  dueAt,
  doneAt,
  finished = false,
  paused,
}: {
  dueAt: string
  doneAt: string | null
  /** The ticket was finished, so this deadline no longer matters */
  finished?: boolean
  paused: boolean
}) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  if (doneAt) return new Date(doneAt) <= new Date(dueAt) ? t('sla.met') : t('sla.missed')
  if (finished) return '–'
  return (
    <>
      {formatTime(dueAt)} <TimeLeft dueAt={dueAt} paused={paused} />
    </>
  )
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}

function AssigneeSelect({
  assigneeId,
  assigneeName,
  disabled,
  onChange,
}: {
  assigneeId: string | null
  assigneeName: string | null
  disabled: boolean
  onChange: (agentId: string) => void
}) {
  const { t } = useTranslation()
  const agents = useAgents()
  const options = (agents.data ?? []).map(({ id, fullName, available }) => ({
    value: id,
    label: available ? fullName : `${fullName} (${t('nav.away')})`,
  }))
  // The current assignee may no longer be an agent
  if (assigneeId && !options.some((option) => option.value === assigneeId)) {
    options.unshift({ value: assigneeId, label: assigneeName ?? '' })
  }
  return (
    <SelectField
      label={t('tickets.assignTo')}
      placeholder={t('tickets.unassigned')}
      value={assigneeId ?? ''}
      disabled={disabled}
      options={options}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}
