import { ChevronDown } from 'lucide-react'
import { LEAD_STATUSES, STATUS_COLOR, STATUS_TINT } from '../../constants.js'

// A status badge that can be changed in place.
function StatusSelect({ lead, onChange }) {
  return (
    <span className={`relative inline-flex items-center rounded-full ${STATUS_TINT[lead.status]}`}>
      <span
        aria-hidden="true"
        className={`absolute left-3 size-2 rounded-full ${STATUS_COLOR[lead.status]}`}
      />
      <select
        aria-label={`Status of ${lead.name}`}
        value={lead.status}
        onChange={(event) => onChange({ status: event.target.value })}
        className="min-h-9 cursor-pointer appearance-none rounded-full pr-8 pl-7 text-sm font-medium"
      >
        {LEAD_STATUSES.map((status) => (
          <option key={status} className="bg-white">
            {status}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4" />
    </span>
  )
}

export default StatusSelect
