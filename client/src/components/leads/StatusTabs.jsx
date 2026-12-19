import { LEAD_STATUSES } from '../../constants.js'
import { numberFormat } from '../../utils/format.js'

// Filters by status. `counts` maps each status to its number of leads.
function StatusTabs({ value, counts, onChange }) {
  const total = counts && Object.values(counts).reduce((sum, count) => sum + count, 0)
  const tabs = [
    { label: 'All', status: '', count: total },
    ...LEAD_STATUSES.map((status) => ({ label: status, status, count: counts?.[status] })),
  ]

  return (
    <div
      role="group"
      aria-label="Filter by status"
      className="flex overflow-x-auto border-b border-line px-2"
    >
      {tabs.map(({ label, status, count }) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === status}
          onClick={() => onChange(status)}
          className="flex cursor-pointer items-center gap-2 border-b-2 border-transparent px-3 py-3.5 text-sm font-medium whitespace-nowrap text-muted -outline-offset-2 hover:text-ink aria-pressed:border-brand-ink aria-pressed:text-ink"
        >
          {label}
          <span className="min-w-6 rounded-full bg-page px-1.5 py-0.5 text-center tabular-nums">
            {count === undefined ? '' : numberFormat.format(count)}
          </span>
        </button>
      ))}
    </div>
  )
}

export default StatusTabs
