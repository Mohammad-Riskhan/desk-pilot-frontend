import type { TFunction } from 'i18next'
import type { Report, Satisfaction } from '@/api/reports'
import { downloadCsv, type CsvRow } from '@/lib/csv'

const round = (value: number | null) => (value === null ? null : Math.round(value * 10) / 10)

/** Saves everything on the page as one CSV file, with an empty row between the sections. Times are in minutes. */
export function exportReport(report: Report, { from, to }: { from: string; to: string }, t: TFunction) {
  const { summary } = report
  const inMinutes = (key: string) => `${t(key)} (${t('common.minutes')})`

  const satisfaction = (title: string, nameKey: string, groups: Satisfaction[]): CsvRow[] => [
    [],
    [title],
    [
      t(nameKey),
      t('reports.lowRatings'),
      t('reports.unhappyTickets'),
      t('reports.ratings'),
      t('reports.avgRating'),
    ],
    ...groups.map((group) => [
      group.name,
      group.lowRatings,
      group.unhappyTickets,
      group.ratings,
      round(group.avgRating),
    ]),
  ]

  downloadCsv(`report_${from}_${to}.csv`, [
    [t('common.from'), from],
    [t('common.to'), to],
    [],
    [t('reports.created'), summary.created],
    [t('reports.resolved'), summary.resolved],
    [inMinutes('reports.avgFirstResponse'), round(summary.avgFirstResponseMinutes)],
    [inMinutes('reports.avgResolution'), round(summary.avgResolutionMinutes)],
    [`${t('reports.slaCompliance')} (%)`, round(summary.slaMetPercent)],
    [t('reports.avgRating'), round(summary.avgRating)],
    [t('reports.ratings'), summary.ratings],
    [],
    [t('reports.date'), t('reports.created'), t('reports.resolved')],
    ...report.daily.map((day) => [day.date, day.created, day.resolved]),
    [],
    [t('reports.backlogStatus')],
    ...report.backlogByStatus.map(({ status, count }) => [t(`status.${status}`), count]),
    [],
    [t('reports.backlogPriority')],
    ...report.backlogByPriority.map(({ priority, count }) => [t(`priority.${priority}`), count]),
    [],
    [
      t('reports.agent'),
      t('reports.resolved'),
      inMinutes('reports.handling'),
      t('reports.avgRating'),
      t('reports.breaches'),
    ],
    ...report.agents.map((agent) => [
      agent.name,
      agent.resolved,
      round(agent.avgHandlingMinutes),
      round(agent.avgRating),
      agent.slaBreaches,
    ]),
    ...satisfaction(t('reports.unhappy'), 'tickets.category', report.satisfactionByCategory),
    ...satisfaction(t('reports.unhappy'), 'reports.agent', report.satisfactionByAgent),
  ])
}
