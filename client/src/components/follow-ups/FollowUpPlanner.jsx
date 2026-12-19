import { useState } from 'react'
import { dayFromToday } from '../../utils/format.js'

const SHORTCUTS = [
  { label: 'Tomorrow', offset: 1 },
  { label: 'In 3 days', offset: 3 },
  { label: 'In a week', offset: 7 },
]

// Give it key={lead.followUpOn}, so the draft resets once the date is saved.
function FollowUpPlanner({ lead, onChange }) {
  const saved = lead.followUpOn ?? ''
  const [draft, setDraft] = useState(saved)

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="date"
          aria-label="Follow-up date"
          min={dayFromToday()}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="control"
        />
        {/* Saved on request: typing a year passes through dates nobody meant. */}
        {draft !== saved && (
          <button
            type="button"
            onClick={() => onChange({ followUpOn: draft })}
            className="btn btn-primary"
          >
            Save
          </button>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {SHORTCUTS.map(({ label, offset }) => (
          <button
            key={label}
            type="button"
            onClick={() => onChange({ followUpOn: dayFromToday(offset) })}
            className="min-h-8 cursor-pointer rounded-full border border-line px-3 text-sm hover:bg-page"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default FollowUpPlanner
