import { ArrowDown, ArrowUp, Handshake, ShoppingCart, TrendingUp, Trophy } from 'lucide-react'
import {
  countLeads,
  formatMonth,
  formatShortRupees,
  numberFormat,
  percentFormat,
  rupeeFormat,
} from '../../utils/format.js'
import TrendChart from '../charts/TrendChart.jsx'
import Panel from '../ui/Panel.jsx'

const CRORE = 10_000_000

// Amounts from one crore up are shortened, so they fit next to the others.
function formatAmount(value) {
  return value >= CRORE ? formatShortRupees(value) : rupeeFormat.format(value)
}

// A percentage needs sales to compare with; without them, last month's figure says it all.
function MonthChange({ value, previous, month }) {
  const monthName = formatMonth(month, { withYear: false })
  if (previous === 0 || value === previous) return `${formatAmount(previous)} in ${monthName}`
  const isUp = value > previous
  const Icon = isUp ? ArrowUp : ArrowDown
  return (
    <span
      className={`mt-0.5 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold whitespace-nowrap ${
        isUp ? 'bg-success/12 text-[#0b7a3b]' : 'bg-danger/10 text-danger'
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="sr-only">{isUp ? 'up' : 'down'} </span>
      {percentFormat.format(Math.abs(value - previous) / previous)} vs {monthName}
    </span>
  )
}

function SalesPanel({ sales, convertedLeads, openLeads, className }) {
  const lastMonth = sales.byMonth.at(-2)
  const figures = [
    {
      label: 'Won this month',
      value: sales.wonThisMonth,
      note: (
        <MonthChange
          value={sales.wonThisMonth}
          previous={lastMonth.value}
          month={lastMonth.month}
        />
      ),
      icon: TrendingUp,
      iconClass: 'bg-success/12 text-success',
    },
    {
      label: 'Won in total',
      value: sales.won,
      note: `${numberFormat.format(convertedLeads)} ${convertedLeads === 1 ? 'customer' : 'customers'}`,
      icon: Trophy,
      iconClass: 'bg-status-converted/12 text-status-converted',
    },
    {
      label: 'Open deals',
      value: sales.open,
      note: countLeads(openLeads),
      icon: Handshake,
      iconClass: 'bg-status-interested/12 text-status-interested',
    },
  ]

  return (
    <Panel
      title="Sales overview"
      icon={ShoppingCart}
      link={{ to: '/reports', label: 'View reports' }}
      className={className}
    >
      <dl className="mb-6 grid gap-4 @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-line">
        {figures.map(({ label, value, note, icon: Icon, iconClass }) => (
          <div key={label} className="flex items-center gap-2.5 @6xl:gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-md @6xl:size-12 @6xl:rounded-lg ${iconClass}`}
            >
              <Icon aria-hidden="true" className="size-5 @6xl:size-6" />
            </span>
            <div className="min-w-0">
              <dt className="text-sm">{label}</dt>
              <dd className="text-lg font-bold tracking-tight @5xl:text-xl @6xl:text-2xl">
                {formatAmount(value)}
              </dd>
              <dd className="text-xs text-muted">{note}</dd>
            </div>
          </div>
        ))}
      </dl>
      <TrendChart
        title="Sales per month"
        showTitle
        points={sales.byMonth.map(({ month }) => ({
          key: month,
          label: formatMonth(month),
          axisLabel: formatMonth(month, { withYear: false }),
        }))}
        series={[
          {
            label: 'won',
            color: 'text-success',
            values: sales.byMonth.map(({ value }) => value),
          },
        ]}
        format={rupeeFormat.format}
        formatAxis={formatShortRupees}
        emptyText="No sales yet. Change a lead with a deal value to Converted to see it here."
      />
    </Panel>
  )
}

export default SalesPanel
