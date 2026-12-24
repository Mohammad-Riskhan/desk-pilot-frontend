import { Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { errorKeys } from '@/api/axios'
import { useMe } from '@/api/hooks/useAuth'
import { useMessages } from '@/api/hooks/useTickets'
import { downloadAttachment } from '@/api/tickets'
import type { AttachmentInfo, Message, TicketActions } from '@/api/types'
import { QueryState } from '@/components/QueryState'
import { formatFileSize, useFormatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { MessageForm } from './MessageForm'

export function Conversation({ ticketId, actions }: { ticketId: string; actions: TicketActions }) {
  const messages = useMessages(ticketId)
  if (!messages.data) return <QueryState query={messages} />
  return (
    <div className="grid gap-4">
      <ol className="grid gap-3">
        {messages.data.map((message) => (
          <li key={message.id} className="min-w-0">
            {message.type === 'EVENT' ? <EventLine event={message} /> : <MessageCard message={message} />}
          </li>
        ))}
      </ol>
      {(actions.reply || actions.note) && <MessageForm ticketId={ticketId} actions={actions} />}
    </div>
  )
}

function EventLine({ event }: { event: Extract<Message, { type: 'EVENT' }> }) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  const value = {
    STATUS_CHANGED: () => t(`status.${event.eventValue}`),
    PRIORITY_CHANGED: () => t(`priority.${event.eventValue}`),
    ESCALATED: () => t(`priority.${event.eventValue}`),
    ASSIGNED: () => event.eventValue,
    CATEGORY_CHANGED: () => event.eventValue,
  }[event.eventType]()

  return (
    <p className="px-4 text-center text-sm text-muted wrap-anywhere">
      {t(`events.${event.eventType}`, { value })} · {event.authorName ?? t('events.system')} ·{' '}
      {formatTime(event.createdAt)}
    </p>
  )
}

function MessageCard({ message }: { message: Extract<Message, { type: 'PUBLIC' | 'NOTE' }> }) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  const { data: user } = useMe()
  const isMine = message.authorId === user?.id

  return (
    <article
      className={cn(
        'rounded-lg border border-line bg-surface p-4',
        isMine && 'bg-brand-soft',
        message.type === 'NOTE' && 'border-amber-300 bg-amber-50',
      )}
    >
      <header className="mb-2 flex flex-wrap items-baseline gap-x-2">
        <span className="font-medium wrap-anywhere">{message.authorName}</span>
        <span className="text-sm text-muted">
          {isMine ? t('conversation.you') : t(`roles.${message.authorRole}`)}
        </span>
        {message.type === 'NOTE' && (
          <span className="text-sm font-semibold text-amber-900">{t('conversation.note')}</span>
        )}
        <time dateTime={message.createdAt} className="ml-auto text-sm text-muted">
          {formatTime(message.createdAt)}
        </time>
      </header>
      <p className="wrap-anywhere whitespace-pre-wrap">{message.body}</p>
      {message.attachments.length > 0 && (
        <ul className="mt-3 grid gap-1">
          {message.attachments.map((file) => (
            <li key={file.id}>
              <AttachmentButton file={file} />
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function AttachmentButton({ file }: { file: AttachmentInfo }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      className="flex min-h-11 max-w-full items-center gap-2 text-left text-brand underline"
      onClick={() => downloadAttachment(file).catch((error) => toast.error(t(errorKeys(error))))}
    >
      <Download aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 wrap-anywhere">
        {file.fileName} ({formatFileSize(file.sizeBytes)})
      </span>
    </button>
  )
}
