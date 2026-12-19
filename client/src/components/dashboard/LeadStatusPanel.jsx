import { ChartPie } from 'lucide-react'
import { STATUS_COLOR, STATUS_TEXT_COLOR } from '../../constants.js'
import { numberFormat, percentFormat } from '../../utils/format.js'
import Donut from '../charts/Donut.jsx'
import Panel from '../ui/Panel.jsx'

function LeadStatusPanel({ byStatus, total, className }) {
  return (
    <Panel
      title="Lead status"
      icon={ChartPie}
      link={{ to: '/leads?view=board', label: 'View board' }}
      className={className}
    >
      <div className="flex flex-1 flex-wrap items-center justify-center gap-x-4 gap-y-5 @6xl:gap-x-6">
        <Donut
          segments={byStatus.map(({ status, count }) => ({
            key: status,
            count,
            color: STATUS_TEXT_COLOR[status],
          }))}
          total={total}
          label="Total"
          className="size-32 shrink-0 @6xl:size-40"
        />
        <ul className="min-w-40 flex-1 space-y-3 text-sm">
          {byStatus.map(({ status, count }) => (
            <li key={status} className="flex items-center gap-2 tabular-nums">
              <span
                aria-hidden="true"
                className={`size-3 shrink-0 rounded-full ${STATUS_COLOR[status]}`}
              />
              <span className="flex-1 whitespace-nowrap">{status}</span>
              <span className="font-semibold">{numberFormat.format(count)}</span>
              <span className="w-10 text-right text-muted">
                {percentFormat.format(count / total)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

export default LeadStatusPanel
