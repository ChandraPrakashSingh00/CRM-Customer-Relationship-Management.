import { ArrowRight, ArrowUp, ChartNoAxesCombined, UserCheck, Users, UserX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { numberFormat, percentFormat } from '../../utils/format.js'
import Sparkline from '../charts/Sparkline.jsx'

const DAYS = 30

const TONES = {
  orange: {
    card: 'to-brand/10 shadow-brand/10',
    icon: 'from-[#ffa51f] to-[#ee6a00] ring-brand/15',
    line: 'text-brand',
  },
  blue: {
    card: 'to-status-converted/10 shadow-status-converted/10',
    icon: 'from-[#3fa5ff] to-[#1268e8] ring-status-converted/15',
    line: 'text-status-converted',
  },
  purple: {
    card: 'to-status-interested/10 shadow-status-interested/10',
    icon: 'from-[#a557f5] to-[#7a22d6] ring-status-interested/15',
    line: 'text-status-interested',
  },
  green: {
    card: 'to-success/10 shadow-success/10',
    icon: 'from-[#35c46d] to-[#0c8f45] ring-success/15',
    line: 'text-success',
  },
}

const sum = (values) => values.reduce((total, value) => total + value, 0)

// What a total stood at on the evening of each day, worked out backwards from what it is now.
function runningTotals(total, changes) {
  return changes.map((_, index) => total - sum(changes.slice(index + 1)))
}

function StatCard({ to, title, icon: Icon, tone, value, note, trend }) {
  const { card, icon, line } = TONES[tone]
  return (
    <Link
      to={to}
      className={`flex gap-3 rounded-lg border border-white bg-linear-to-br from-white from-45% p-4 shadow-lg hover:brightness-98 @max-xl:flex-col @6xl:gap-4 @6xl:p-5 ${card}`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-full bg-linear-to-br text-white ring-6 ${icon}`}
      >
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-medium @6xl:text-base">{title}</h2>
        <div className="flex items-end justify-between gap-3">
          <p className="text-3xl leading-10 font-bold tracking-tight">{value}</p>
          <Sparkline values={trend} color={line} className="mb-1.5 h-8 max-w-28 min-w-8 flex-1" />
        </div>
        <p className="mt-1 text-sm">{note}</p>
      </div>
    </Link>
  )
}

function Change({ count }) {
  if (count === 0) return <span className="text-muted">None in {DAYS} days</span>
  return (
    <span className="inline-flex items-center gap-1 font-medium text-[#0b7a3b]">
      <ArrowUp aria-hidden="true" className="size-4 shrink-0" />
      {numberFormat.format(count)} in {DAYS} days
    </span>
  )
}

function StatCards({ totalLeads, convertedLeads, unassignedLeads, byDay }) {
  const days = byDay.slice(-DAYS)
  const added = days.map(({ count }) => count)
  const converted = days.map((day) => day.converted)
  const totals = runningTotals(totalLeads, added)
  const convertedTotals = runningTotals(convertedLeads, converted)

  return (
    <div className="grid grid-cols-2 gap-4 @4xl:grid-cols-4">
      <StatCard
        to="/leads"
        title="Total leads"
        icon={Users}
        tone="orange"
        value={numberFormat.format(totalLeads)}
        note={<Change count={sum(added)} />}
        trend={totals}
      />
      <StatCard
        to="/leads?status=Converted"
        title="Converted leads"
        icon={UserCheck}
        tone="blue"
        value={numberFormat.format(convertedLeads)}
        note={<Change count={sum(converted)} />}
        trend={convertedTotals}
      />
      <StatCard
        to="/leads?assignedTo=unassigned"
        title="Unassigned leads"
        icon={UserX}
        tone="purple"
        value={numberFormat.format(unassignedLeads)}
        note={
          unassignedLeads > 0 ? (
            <span className="inline-flex items-center gap-1 font-medium text-status-interested">
              Assign now
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </span>
          ) : (
            <span className="text-muted">All assigned</span>
          )
        }
        trend={runningTotals(
          unassignedLeads,
          days.map(({ unassigned }) => unassigned),
        )}
      />
      <StatCard
        to="/reports"
        title="Conversion rate"
        icon={ChartNoAxesCombined}
        tone="green"
        value={percentFormat.format(convertedLeads / totalLeads)}
        note={
          <span className="text-muted">
            {numberFormat.format(convertedLeads)} of {numberFormat.format(totalLeads)}
          </span>
        }
        trend={totals.map((total, index) =>
          total > 0 ? Math.min(1, convertedTotals[index] / total) : 0,
        )}
      />
    </div>
  )
}

export default StatCards
