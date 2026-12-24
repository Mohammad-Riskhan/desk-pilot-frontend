import { Sparkles } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { errorKeys } from '@/api/axios'
import { useDraftReply } from '@/api/hooks/useAi'
import { useAddMessage } from '@/api/hooks/useTickets'
import type { TicketActions } from '@/api/types'
import { ChoiceButtons } from '@/components/ChoiceButtons'
import { FilePicker } from '@/components/FilePicker'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextAreaField } from '@/components/ui/text-field'
import { cn } from '@/lib/utils'

type Kind = 'reply' | 'note'

/** Sends a reply or, for staff, an internal note. */
export function MessageForm({ ticketId, actions }: { ticketId: string; actions: TicketActions }) {
  const { t } = useTranslation()
  const add = useAddMessage(ticketId)
  const draft = useDraftReply(ticketId)
  const [chosen, setChosen] = useState<Kind>('reply')
  const [body, setBody] = useState('')
  const [files, setFiles] = useState<File[]>([])
  // Never fall back from a note to a reply: the customer would see it
  const kind: Kind = actions.reply ? chosen : 'note'

  function submit(event: SubmitEvent) {
    event.preventDefault()
    add.mutate(
      { body, internal: kind === 'note', files },
      {
        onSuccess: () => {
          setBody('')
          setFiles([])
        },
      },
    )
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        'grid gap-3 rounded-lg border border-line bg-surface p-4',
        kind === 'note' && 'border-amber-300 bg-amber-50',
      )}
    >
      {actions.reply && actions.note && (
        <ChoiceButtons<Kind>
          options={[
            { value: 'reply', label: t('conversation.reply') },
            { value: 'note', label: t('conversation.note') },
          ]}
          value={kind}
          onChange={setChosen}
        />
      )}
      {add.isError && <Alert tone="danger">{t(errorKeys(add.error))}</Alert>}
      <TextAreaField
        label={kind === 'note' ? t('conversation.notePlaceholder') : t('conversation.replyPlaceholder')}
        rows={4}
        maxLength={10000}
        value={body}
        readOnly={add.isPending || draft.isPending}
        onChange={(event) => setBody(event.target.value)}
      />
      {kind === 'reply' && actions.draftReply && (
        <div className="grid gap-2">
          {draft.isError && <Alert tone="danger">{t(errorKeys(draft.error))}</Alert>}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Button
              variant="outline"
              // Never replaces text that the agent already typed
              disabled={draft.isPending || add.isPending || !!body.trim()}
              onClick={() => draft.mutate(undefined, { onSuccess: setBody })}
            >
              <Sparkles aria-hidden className="size-4" />
              {draft.isPending ? t('ai.drafting') : t('ai.draft')}
            </Button>
            <p className="text-sm text-muted">{t('ai.draftHint')}</p>
          </div>
        </div>
      )}
      <FilePicker files={files} onChange={setFiles} />
      <Button type="submit" className="justify-self-end" disabled={add.isPending || !body.trim()}>
        {add.isPending
          ? t('conversation.sending')
          : kind === 'note'
            ? t('conversation.saveNote')
            : t('conversation.send')}
      </Button>
    </form>
  )
}
