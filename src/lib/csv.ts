import { saveFile } from './saveFile'

export type CsvRow = (string | number | null)[]

function cell(value: string | number | null) {
  if (typeof value !== 'string') return value ?? ''
  // A spreadsheet would run text that starts like this as a formula
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export function downloadCsv(fileName: string, rows: CsvRow[]) {
  const text = rows.map((row) => row.map(cell).join(',')).join('\r\n')
  // The byte order mark makes Excel read Sinhala and Tamil correctly
  saveFile(fileName, new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }))
}
