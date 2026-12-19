import { History, StickyNote, UserPlus } from 'lucide-react'
import { dateTimeFormat } from '../../utils/format.js'

const ICONS = { note: StickyNote, change: History, added: UserPlus }

// Notes and changes, newest first, ending with the day the lead was added.
function LeadHistory({ activities, lead }) {
  const items = [
    ...activities,
    { _id: 'added', type: 'added', text: 'Lead added', createdAt: lead.createdAt },
  ]

  return (
    <ol className="mt-4">
      {items.map(({ _id, type, text, createdAt }) => {
        const Icon = ICONS[type]
        return (
          <li key={_id} className="group flex gap-3 text-sm">
            <div className="flex flex-col items-center">
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full ${
                  type === 'note' ? 'bg-brand text-white' : 'bg-page text-muted'
                }`}
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <span className="w-px flex-1 bg-line group-last:hidden" />
            </div>
            <div className="min-w-0 flex-1 pt-1.5 pb-5">
              <p
                className={`wrap-anywhere whitespace-pre-wrap ${type === 'note' ? 'font-medium' : ''}`}
              >
                {text}
              </p>
              <p className="text-muted">{dateTimeFormat.format(new Date(createdAt))}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default LeadHistory
