import { STATUS_COLOR, STATUS_TINT } from '../../constants.js'

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap ${STATUS_TINT[status]}`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${STATUS_COLOR[status]}`} />
      {status}
    </span>
  )
}

export default StatusBadge
