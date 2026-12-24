import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useMe } from '@/api/hooks/useAuth'
import { useTickets } from '@/api/hooks/useTickets'
import type { TicketView } from '@/api/tickets'
import type { TicketListItem } from '@/api/types'
import { ChoiceButtons } from '@/components/ChoiceButtons'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { QueryState } from '@/components/QueryState'
import { EscalatedBadge, NextDeadline } from '@/components/SlaBadges'
import { PriorityLabel, StatusBadge, UnhappyBadge } from '@/components/TicketBadges'
import { buttonVariants } from '@/components/ui/button-variants'
import { TextField } from '@/components/ui/text-field'
import { useFormatTime } from '@/lib/format'
import { useDebounced } from '@/lib/useDebounced'

const viewLabels: Record<TicketView, string> = {
  MINE: 'tickets.tabMine',
  UNASSIGNED: 'tickets.tabUnassigned',
  OPEN: 'tickets.tabAll',
  ESCALATED: 'tickets.tabEscalated',
  FINISHED: 'tickets.tabClosed',
}
const agentViews: TicketView[] = ['MINE', 'UNASSIGNED', 'FINISHED']
const managerViews: TicketView[] = ['OPEN', 'UNASSIGNED', 'ESCALATED', 'FINISHED']

/** "My tickets" for customers and the ticket queue for staff. */
export function TicketListPage() {
  const { t } = useTranslation()
  const { data: user } = useMe()
  const isCustomer = user?.role === 'CUSTOMER'
  const views = user?.role === 'AGENT' ? agentViews : managerViews
  const [view, setView] = useState<TicketView>(views[0])
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(0)
  const search = useDebounced(searchText)
  const tickets = useTickets({ view: isCustomer ? undefined : view, search, page })

  return (
    <>
      <PageHeader
        title={isCustomer ? t('tickets.myTitle') : t('tickets.queueTitle')}
        action={
          <Link to="/tickets/new" className={buttonVariants()}>
            <Plus aria-hidden className="size-4" />
            {t('nav.newTicket')}
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        {!isCustomer && (
          <ChoiceButtons
            options={views.map((value) => ({ value, label: t(viewLabels[value]) }))}
            value={view}
            onChange={(value) => {
              setView(value)
              setPage(0)
            }}
          />
        )}
        <div className="w-full sm:w-72">
          <TextField
            label={t('tickets.searchPlaceholder')}
            type="search"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value)
              setPage(0)
            }}
          />
        </div>
      </div>

      {!tickets.data ? (
        <QueryState query={tickets} />
      ) : tickets.data.items.length === 0 ? (
        <p>{isCustomer && !search ? t('tickets.emptyCustomer') : t('tickets.empty')}</p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {tickets.data.items.map((ticket) => (
              <TicketRow key={ticket.id} ticket={ticket} isCustomer={isCustomer} />
            ))}
          </ul>
          <Pagination page={page} totalPages={tickets.data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  )
}

function TicketRow({ ticket, isCustomer }: { ticket: TicketListItem; isCustomer: boolean }) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  return (
    <li>
      <Link
        to={`/tickets/${ticket.id}`}
        className="grid gap-x-6 gap-y-2 p-4 hover:bg-brand-soft md:grid-cols-[minmax(0,1fr)_12rem_11rem]"
      >
        <div className="min-w-0">
          <p className="font-medium wrap-anywhere">{ticket.subject}</p>
          <p className="text-sm text-muted wrap-anywhere">
            {[ticket.key, ticket.categoryName, !isCustomer && ticket.customerName]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:block">
          <div className="flex flex-wrap gap-1">
            <StatusBadge status={ticket.status} />
            {ticket.sla?.escalated && <EscalatedBadge />}
            {ticket.unhappy && <UnhappyBadge />}
          </div>
          <p className="text-sm text-muted wrap-anywhere md:mt-1">
            {ticket.assigneeName ?? t('tickets.unassigned')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 md:block">
          <PriorityLabel priority={ticket.priority} />
          {ticket.sla && (
            <p>
              <NextDeadline sla={ticket.sla} />
            </p>
          )}
          <p className="text-sm text-muted">{formatTime(ticket.createdAt)}</p>
        </div>
      </Link>
    </li>
  )
}
