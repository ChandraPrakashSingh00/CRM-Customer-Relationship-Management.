import { ChartNoAxesColumnIncreasing } from 'lucide-react'
import { useState } from 'react'
import { formatMonth, formatShortDay, numberFormat } from '../../utils/format.js'
import TrendChart from '../charts/TrendChart.jsx'
import Panel from '../ui/Panel.jsx'

const MONTHS = 12
const RANGES = [
  { days: 7, label: '7D' },
  { days: 30, label: '30D' },
  { days: 90, label: '90D' },
  // A year is drawn per month, because a point per day would be too fine to read.
  { days: null, label: '1Y' },
]

const describeRange = (days) =>
  days ? `Leads added per day, last ${days} days` : `Leads added per month, last ${MONTHS} months`

function getDays(byDay, days) {
  return byDay.slice(-days).map(({ day, count }, index) => {
    const label = formatShortDay(day)
    return { key: day, label, axisLabel: index === days - 1 ? 'Today' : label, count }
  })
}

function getMonths(byDay) {
  const counts = new Map()
  for (const { day, count } of byDay) {
    const month = day.slice(0, 7)
    counts.set(month, (counts.get(month) ?? 0) + count)
  }
  return [...counts].slice(-MONTHS).map(([month, count]) => ({
    key: month,
    label: formatMonth(month),
    axisLabel: formatMonth(month, { withYear: false }),
    count,
  }))
}

function LeadsOverview({ byDay, className }) {
  const [days, setDays] = useState(30)
  const points = days ? getDays(byDay, days) : getMonths(byDay)
  const title = describeRange(days)

  return (
    <Panel
      title="Leads overview"
      icon={ChartNoAxesColumnIncreasing}
      subtitle={title}
      action={
        <div role="group" aria-label="Period" className="flex gap-1.5 @xl:gap-2">
          {RANGES.map((range) => (
            <button
              key={range.label}
              type="button"
              aria-pressed={range.days === days}
              aria-label={describeRange(range.days)}
              onClick={() => setDays(range.days)}
              className="pill"
            >
              {range.label}
            </button>
          ))}
        </div>
      }
      className={className}
    >
      <TrendChart
        // A value pointed at in one period has no place in another.
        key={days}
        title={title}
        highlightLast
        points={points}
        series={[
          { label: 'added', color: 'text-brand', values: points.map(({ count }) => count) },
        ]}
        format={numberFormat.format}
        emptyText="No leads added in this period"
      />
    </Panel>
  )
}

export default LeadsOverview
