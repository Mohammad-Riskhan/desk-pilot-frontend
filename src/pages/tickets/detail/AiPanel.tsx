import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { errorKeys } from '@/api/axios'
import { useSummarize } from '@/api/hooks/useAi'
import { useDecideSuggestion } from '@/api/hooks/useTickets'
import type { TicketDetail, TriageSuggestion } from '@/api/types'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

/** The AI help for staff: the triage suggestion and the summary. It changes nothing until someone accepts. */
export function AiPanel({ detail: { ticket, actions, suggestion } }: { detail: TicketDetail }) {
  return (
    <div className="mb-4 grid gap-4 empty:hidden">
      {suggestion && <Suggestion ticketId={ticket.id} suggestion={suggestion} />}
      {actions.summarize && <Summary ticketId={ticket.id} />}
    </div>
  )
}

function Suggestion({ ticketId, suggestion }: { ticketId: string; suggestion: TriageSuggestion }) {
  const { t } = useTranslation()
  const decide = useDecideSuggestion(ticketId)
  return (
    <Card title={t('ai.suggestion')}>
      <dl className="flex flex-wrap gap-x-6 gap-y-2">
        {suggestion.categoryName && (
          <Item label={t('tickets.category')}>{suggestion.categoryName}</Item>
        )}
        {suggestion.priority && (
          <Item label={t('tickets.priority')}>{t(`priority.${suggestion.priority}`)}</Item>
        )}
      </dl>
      {decide.isError && <Alert tone="danger">{t(errorKeys(decide.error))}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button disabled={decide.isPending} onClick={() => decide.mutate(true)}>
          {t('ai.accept')}
        </Button>
        <Button variant="outline" disabled={decide.isPending} onClick={() => decide.mutate(false)}>
          {t('ai.ignore')}
        </Button>
      </div>
    </Card>
  )
}

function Summary({ ticketId }: { ticketId: string }) {
  const { t } = useTranslation()
  const summarize = useSummarize(ticketId)
  return (
    <>
      <Button
        variant="outline"
        className="justify-self-start"
        disabled={summarize.isPending}
        onClick={() => summarize.mutate()}
      >
        <Sparkles aria-hidden className="size-4" />
        {summarize.isPending ? t('ai.summarizing') : t('ai.summarize')}
      </Button>
      {summarize.isError && <Alert tone="danger">{t(errorKeys(summarize.error))}</Alert>}
      {summarize.data && (
        <Card title={t('ai.summary')}>
          <dl className="grid gap-3">
            <Item label={t('ai.problem')}>{summarize.data.problem}</Item>
            <Item label={t('ai.stepsTaken')}>{summarize.data.stepsTaken}</Item>
            <Item label={t('ai.nextStep')}>{summarize.data.nextStep}</Item>
          </dl>
        </Card>
      )}
    </>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      aria-label={title}
      className="grid gap-3 rounded-lg border border-brand bg-brand-soft p-4"
    >
      <h2 className="flex items-center gap-2 font-semibold">
        <Sparkles aria-hidden className="size-4 shrink-0" />
        {title}
      </h2>
      {children}
    </section>
  )
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}
