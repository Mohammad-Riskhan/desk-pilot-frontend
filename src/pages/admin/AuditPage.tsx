import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { auditActions, type AuditAction, type AuditEntry } from '@/api/audit'
import { useAuditLog } from '@/api/hooks/useAudit'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { QueryState } from '@/components/QueryState'
import { SelectField } from '@/components/ui/select-field'
import { TextField } from '@/components/ui/text-field'
import { useFormatTime } from '@/lib/format'
import { useDebounced } from '@/lib/useDebounced'

export function AuditPage() {
  const { t } = useTranslation()
  const [action, setAction] = useState<AuditAction | ''>('')
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(0)
  const search = useDebounced(searchText)
  const log = useAuditLog({ action: action || undefined, search, page })

  return (
    <>
      <PageHeader title={t('audit.title')} subtitle={t('audit.subtitle')} />
      <div className="mb-4 grid gap-4 sm:max-w-2xl sm:grid-cols-2">
        <SelectField
          label={t('audit.action')}
          value={action}
          options={[
            { value: '', label: t('common.all') },
            ...auditActions.map((value) => ({ value, label: t(`audit.actions.${value}`) })),
          ]}
          onChange={(event) => {
            setAction(event.target.value as AuditAction | '')
            setPage(0)
          }}
        />
        <TextField
          label={t('audit.search')}
          type="search"
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value)
            setPage(0)
          }}
        />
      </div>

      {!log.data ? (
        <QueryState query={log} />
      ) : log.data.items.length === 0 ? (
        <p>{t('audit.empty')}</p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {log.data.items.map((entry) => (
              <EntryRow key={entry.id} entry={entry} />
            ))}
          </ul>
          <Pagination page={page} totalPages={log.data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  )
}

function EntryRow({ entry }: { entry: AuditEntry }) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  const { subject, before, after } = useEntryText(entry)
  return (
    <li className="grid gap-x-6 gap-y-1 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_12rem]">
      <div className="min-w-0">
        <p className="font-medium wrap-anywhere">{subject}</p>
        <p className="text-sm text-muted">{t(`audit.actions.${entry.action}`)}</p>
      </div>
      <p className="min-w-0 wrap-anywhere">
        {before !== null && (
          <>
            <span className="sr-only">{t('audit.before')}: </span>
            {before} <span aria-hidden>→ </span>
          </>
        )}
        {after !== null && (
          <>
            <span className="sr-only">{t('audit.after')}: </span>
            {after}
          </>
        )}
      </p>
      <div className="min-w-0 text-sm text-muted">
        <p className="wrap-anywhere">{entry.actorName ?? t('events.system')}</p>
        <p>{formatTime(entry.createdAt)}</p>
      </div>
    </li>
  )
}

/** The API sends codes such as HIGH; this shows them in the user's language. */
function useEntryText({ action, subject, before, after }: AuditEntry) {
  const { t } = useTranslation()

  function show(value: string | null) {
    switch (action) {
      case 'TICKET_STATUS_CHANGED':
        return value && t(`status.${value}`)
      case 'TICKET_PRIORITY_CHANGED':
      case 'TICKET_ESCALATED':
      case 'CATEGORY_CREATED':
      case 'CATEGORY_PRIORITY_CHANGED':
        return value && t(`priority.${value}`)
      case 'USER_CREATED':
      case 'USER_ROLE_CHANGED':
        return value && t(`roles.${value}`)
      case 'USER_CATEGORIES_CHANGED':
        return value || t('users.allCategories')
      case 'SLA_TARGET_CHANGED':
        return `${value} ${t('common.minutes')}`
      case 'AI_SWITCHED':
        return t(value === 'true' ? 'settings.on' : 'settings.off')
      case 'TICKET_ASSIGNED':
        return value ?? t('tickets.unassigned')
      default:
        return value
    }
  }

  return {
    subject: action === 'SLA_TARGET_CHANGED' ? t(`priority.${subject}`) : subject,
    before: show(before),
    after: show(after),
  }
}
