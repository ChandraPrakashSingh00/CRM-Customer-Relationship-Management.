import { CircleAlert } from 'lucide-react'
import { dayFromToday, formatFollowUpDay } from '../../utils/format.js'

// A planned follow-up day; a missed one is marked as overdue.
function FollowUpDay({ day }) {
  if (!day) return <span className="text-muted">Not planned</span>

  if (day < dayFromToday()) {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-danger">
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
        <span>
          {formatFollowUpDay(day)}
          <span className="sr-only">, overdue</span>
        </span>
      </span>
    )
  }

  return <span className={day === dayFromToday() ? 'font-medium' : ''}>{formatFollowUpDay(day)}</span>
}

export default FollowUpDay
