/** Horizontal bars for a few counts. Each one shows its label and number, so it needs no axis or tooltip. */
export function BarList({ items }: { items: { label: string; count: number }[] }) {
  const max = Math.max(1, ...items.map((item) => item.count))
  return (
    <ul className="grid gap-3">
      {items.map(({ label, count }) => (
        <li key={label}>
          <div className="mb-1 flex justify-between gap-3">
            <span className="wrap-anywhere">{label}</span>
            <span className="font-semibold tabular-nums">{count}</span>
          </div>
          <div aria-hidden className="h-3 rounded-r bg-brand-soft">
            <div className="h-full rounded-r bg-brand" style={{ width: `${(count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
