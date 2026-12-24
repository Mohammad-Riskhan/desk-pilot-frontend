import { useTranslation } from 'react-i18next'

/** A table on wide screens and one card per row on phones. The first column names the row. */
export function ReportTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  const { t } = useTranslation()
  if (rows.length === 0) return <p className="text-muted">{t('reports.noData')}</p>
  const [nameColumn, ...valueColumns] = columns
  return (
    <>
      <table className="hidden w-full text-left md:table">
        <thead className="border-b border-line text-sm text-muted">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">
              {nameColumn}
            </th>
            {valueColumns.map((column) => (
              <th key={column} scope="col" className="py-2 pl-3 text-right font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(([name, ...values], row) => (
            <tr key={row}>
              <th scope="row" className="py-2 pr-3 font-medium wrap-anywhere">
                {name}
              </th>
              {values.map((value, index) => (
                <td key={index} className="py-2 pl-3 text-right tabular-nums">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-line md:hidden">
        {rows.map(([name, ...values], row) => (
          <li key={row} className="py-3 first:pt-0 last:pb-0">
            <p className="mb-1 font-medium wrap-anywhere">{name}</p>
            <dl className="grid gap-1">
              {values.map((value, index) => (
                <div key={index} className="flex justify-between gap-3">
                  <dt className="text-sm text-muted">{valueColumns[index]}</dt>
                  <dd className="shrink-0">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}
