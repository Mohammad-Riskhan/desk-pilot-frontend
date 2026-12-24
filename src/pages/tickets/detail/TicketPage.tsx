import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { isNotFound } from '@/api/axios'
import { useReadTicketNotifications } from '@/api/hooks/useNotifications'
import { useTicket } from '@/api/hooks/useTickets'
import { ChoiceButtons } from '@/components/ChoiceButtons'
import { QueryState } from '@/components/QueryState'
import { EscalatedBadge } from '@/components/SlaBadges'
import { StatusBadge, UnhappyBadge } from '@/components/TicketBadges'
import { cn } from '@/lib/utils'
import { AiPanel } from './AiPanel'
import { Conversation } from './Conversation'
import { RatingForm } from './RatingForm'
import { TicketDetails } from './TicketDetails'

type Tab = 'conversation' | 'details'

/** One ticket. Large screens show the thread and the details side by side; small ones use two tabs. */
export function TicketPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const query = useTicket(id)
  const [tab, setTab] = useState<Tab>('conversation')

  useReadTicketNotifications(id)

  // Not found after it was open means that it was assigned to another agent
  if (!query.data || isNotFound(query.error)) return <QueryState query={query} />
  const { ticket, actions } = query.data

  return (
    <>
      <header className="mb-4">
        <p className="text-muted">{ticket.key}</p>
        <h1 className="text-2xl font-semibold wrap-anywhere">{ticket.subject}</h1>
        <p className="mt-2 flex flex-wrap gap-1">
          <StatusBadge status={ticket.status} />
          {ticket.sla?.escalated && <EscalatedBadge />}
          {ticket.unhappy && <UnhappyBadge />}
        </p>
      </header>

      <div className="mb-4 lg:hidden">
        <ChoiceButtons<Tab>
          options={[
            { value: 'conversation', label: t('conversation.title') },
            { value: 'details', label: t('tickets.details') },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {/* The key clears a half-written reply and the summary when another ticket is opened */}
      <div key={ticket.id} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={cn('min-w-0 lg:block', tab !== 'conversation' && 'hidden')}>
          {actions.rate && <RatingForm ticketId={ticket.id} />}
          <AiPanel detail={query.data} />
          <Conversation ticketId={ticket.id} actions={actions} />
        </div>
        <div className={cn('min-w-0 lg:block', tab !== 'details' && 'hidden')}>
          <TicketDetails detail={query.data} />
        </div>
      </div>
    </>
  )
}
