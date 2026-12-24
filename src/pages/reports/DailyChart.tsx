import { useTranslation } from 'react-i18next'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Report } from '@/api/reports'

/** Tickets created and resolved per day. The same numbers are in a table below the chart. */
export function DailyChart({ days }: { days: Report['daily'] }) {
  const { t, i18n } = useTranslation()
  if (days.every((day) => day.created === 0 && day.resolved === 0)) {
    return <p className="text-muted">{t('reports.noData')}</p>
  }

  const short = new Intl.DateTimeFormat(i18n.resolvedLanguage, { day: 'numeric', month: 'short' })
  // Without a time, JavaScript would read the date as UTC and could show the day before
  const formatDate = (date: unknown) => short.format(new Date(`${String(date)}T00:00`))
  const line = { type: 'linear', strokeWidth: 2, isAnimationActive: false } as const
  const dot = days.length === 1 && { r: 4 }

  return (
    <>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={days} margin={{ top: 8, right: 16, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              minTickGap={24}
              tickLine={false}
              stroke="var(--color-field)"
              tick={{ fill: 'var(--color-muted)', fontSize: 13 }}
            />
            <YAxis
              allowDecimals={false}
              width={32}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-muted)', fontSize: 13 }}
            />
            <Tooltip labelFormatter={formatDate} itemStyle={{ color: 'var(--color-ink)' }} />
            <Legend itemSorter={null} formatter={(name) => <span className="text-ink">{name}</span>} />
            <Line
              {...line}
              dataKey="created"
              name={t('reports.created')}
              stroke="var(--color-chart-1)"
              dot={dot}
            />
            <Line
              {...line}
              dataKey="resolved"
              name={t('reports.resolved')}
              stroke="var(--color-chart-2)"
              dot={dot}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-2.5 text-brand underline">
          {t('reports.showTable')}
        </summary>
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-surface text-sm text-muted">
              <tr>
                {['reports.date', 'reports.created', 'reports.resolved'].map((key) => (
                  <th key={key} scope="col" className="py-2 pr-3 font-medium">
                    {t(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {days.map((day) => (
                <tr key={day.date}>
                  <th scope="row" className="py-1.5 pr-3 font-normal">
                    {formatDate(day.date)}
                  </th>
                  <td className="py-1.5 pr-3 tabular-nums">{day.created}</td>
                  <td className="py-1.5 pr-3 tabular-nums">{day.resolved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}
