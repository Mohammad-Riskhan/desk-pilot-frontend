import { Download } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useMe } from '@/api/hooks/useAuth'
import { useCategories } from '@/api/hooks/useCategories'
import { useReport } from '@/api/hooks/useReport'
import { useAgents } from '@/api/hooks/useTickets'
import type { Report } from '@/api/reports'
import { ChoiceButtons } from '@/components/ChoiceButtons'
import { PageHeader } from '@/components/PageHeader'
import { QueryState } from '@/components/QueryState'
import { Button } from '@/components/ui/button'
import { SelectField } from '@/components/ui/select-field'
import { TextField } from '@/components/ui/text-field'
import { useFormatDuration } from '@/lib/format'
import { cn } from '@/lib/utils'
import { BarList } from './BarList'
import { DailyChart } from './DailyChart'
import { exportReport } from './exportReport'
import { ReportTable } from './ReportTable'

const periods = { '7': 'reports.last7', '30': 'reports.last30', '90': 'reports.last90' } as const
type Period = keyof typeof periods

/** The date in the user's time zone, as yyyy-mm-dd. */
function dateBefore(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const lastDays = (period: Period) => ({ from: dateBefore(Number(period) - 1), to: dateBefore(0) })

export function ReportsPage() {
  const { t } = useTranslation()
  const { data: user } = useMe()
  const isManager = user?.role !== 'AGENT'
  const [dates, setDates] = useState(() => lastDays('30'))
  const [categoryId, setCategoryId] = useState('')
  const [agentId, setAgentId] = useState('')
  const categories = useCategories()
  const agents = useAgents(isManager)
  const report = useReport({
    ...dates,
    categoryId: categoryId || undefined,
    agentId: agentId || undefined,
  })
  const period = (Object.keys(periods) as Period[]).find(
    (value) => lastDays(value).from === dates.from && dates.to === dateBefore(0),
  )
  // A cleared date input is empty; keep the last valid date then
  const setDate = (name: 'from' | 'to', value: string) => {
    if (value) setDates((current) => ({ ...current, [name]: value }))
  }

  return (
    <>
      <PageHeader
        title={t('reports.title')}
        subtitle={isManager ? t('reports.subtitle') : t('reports.ownSubtitle')}
        action={
          <Button
            variant="outline"
            disabled={!report.data || report.isPlaceholderData || report.isError}
            onClick={() => report.data && exportReport(report.data, dates, t)}
          >
            <Download aria-hidden className="size-4" />
            {t('reports.exportCsv')}
          </Button>
        }
      />

      <div className="mb-6 grid gap-4">
        <ChoiceButtons<Period | ''>
          options={(Object.keys(periods) as Period[]).map((value) => ({ value, label: t(periods[value]) }))}
          value={period ?? ''}
          onChange={(value) => value && setDates(lastDays(value))}
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <TextField
            label={t('common.from')}
            type="date"
            max={dates.to}
            value={dates.from}
            onChange={(event) => setDate('from', event.target.value)}
          />
          <TextField
            label={t('common.to')}
            type="date"
            min={dates.from}
            value={dates.to}
            onChange={(event) => setDate('to', event.target.value)}
          />
          <SelectField
            label={t('tickets.category')}
            value={categoryId}
            options={[
              { value: '', label: t('reports.allCategories') },
              ...(categories.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
            ]}
            onChange={(event) => setCategoryId(event.target.value)}
          />
          {isManager && (
            <SelectField
              label={t('reports.agent')}
              value={agentId}
              options={[
                { value: '', label: t('reports.allAgents') },
                ...(agents.data ?? []).map(({ id, fullName }) => ({ value: id, label: fullName })),
              ]}
              onChange={(event) => setAgentId(event.target.value)}
            />
          )}
        </div>
      </div>

      {!report.data || report.isError ? (
        <QueryState query={report} />
      ) : (
        <div className={cn('grid gap-6', report.isPlaceholderData && 'opacity-60')}>
          <ReportContent report={report.data} />
        </div>
      )}
    </>
  )
}

function ReportContent({ report }: { report: Report }) {
  const { t, i18n } = useTranslation()
  const formatDuration = useFormatDuration()
  const { summary } = report
  const number = new Intl.NumberFormat(i18n.resolvedLanguage, { maximumFractionDigits: 1 })
  const show = (value: number | null) => (value === null ? '–' : number.format(value))
  const duration = (minutes: number | null) =>
    minutes === null ? '–' : formatDuration(minutes * 60_000, 1)

  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label={t('reports.created')} value={show(summary.created)} />
        <Stat label={t('reports.resolved')} value={show(summary.resolved)} />
        <Stat
          label={t('reports.slaCompliance')}
          value={summary.slaMetPercent === null ? '–' : `${show(summary.slaMetPercent)}%`}
        />
        <Stat label={t('reports.avgFirstResponse')} value={duration(summary.avgFirstResponseMinutes)} />
        <Stat label={t('reports.avgResolution')} value={duration(summary.avgResolutionMinutes)} />
        <Stat
          label={t('reports.avgRating')}
          value={summary.avgRating === null ? '–' : `${show(summary.avgRating)} / 5`}
          note={t('reports.ratingsCount', { count: summary.ratings })}
        />
      </dl>

      <Section title={t('reports.daily')}>
        <DailyChart days={report.daily} />
      </Section>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Section title={t('reports.backlogStatus')} note={t('reports.backlogNote')}>
          <BarList
            items={report.backlogByStatus.map(({ status, count }) => ({
              label: t(`status.${status}`),
              count,
            }))}
          />
        </Section>
        <Section title={t('reports.backlogPriority')} note={t('reports.backlogNote')}>
          <BarList
            items={report.backlogByPriority.map(({ priority, count }) => ({
              label: t(`priority.${priority}`),
              count,
            }))}
          />
        </Section>
      </div>

      <Section title={t('reports.agents')}>
        <ReportTable
          columns={[
            t('reports.agent'),
            t('reports.resolved'),
            t('reports.handling'),
            t('reports.avgRating'),
            t('reports.breaches'),
          ]}
          rows={report.agents.map((agent) => [
            agent.name,
            show(agent.resolved),
            duration(agent.avgHandlingMinutes),
            show(agent.avgRating),
            show(agent.slaBreaches),
          ])}
        />
      </Section>

      <Section title={t('reports.unhappy')}>
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {(
            [
              ['reports.byCategory', 'tickets.category', report.satisfactionByCategory],
              ['reports.byAgent', 'reports.agent', report.satisfactionByAgent],
            ] as const
          ).map(([titleKey, nameKey, groups]) => (
            <div key={titleKey} className="min-w-0">
              <h3 className="mb-2 font-medium">{t(titleKey)}</h3>
              <ReportTable
                columns={[
                  t(nameKey),
                  t('reports.lowRatings'),
                  t('reports.unhappyTickets'),
                  t('reports.ratings'),
                  t('reports.avgRating'),
                ]}
                rows={groups.map((group) => [
                  group.name,
                  show(group.lowRatings),
                  show(group.unhappyTickets),
                  show(group.ratings),
                  show(group.avgRating),
                ])}
              />
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
      {note && <dd className="text-sm text-muted">{note}</dd>}
    </div>
  )
}

function Section({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: ReactNode
}) {
  return (
    <section className="min-w-0 rounded-lg border border-line bg-surface p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {note && <p className="text-sm text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}
