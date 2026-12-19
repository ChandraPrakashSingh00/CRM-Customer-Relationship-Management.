import { Check, MessageCircle, Phone } from 'lucide-react'
import { numberFormat } from '../../utils/format.js'
import { whatsAppLink } from '../../utils/whatsapp.js'
import StatusBadge from '../leads/StatusBadge.jsx'
import Avatar from '../ui/Avatar.jsx'
import FollowUpDay from './FollowUpDay.jsx'

// One row per lead; the rows stack their contents where the list is narrow.
function FollowUpList({ title, leads, onOpen, onDone }) {
  return (
    <section className="@container">
      <h2 className="mb-2 font-semibold">
        {title} <span className="font-normal text-muted">{numberFormat.format(leads.length)}</span>
      </h2>
      <ul className="panel divide-y divide-line overflow-hidden text-sm">
        {leads.map((lead) => (
          // The name button covers the whole row; the other controls sit above it.
          <li
            key={lead._id}
            className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3 hover:bg-page/60 @2xl:grid-cols-[minmax(0,1fr)_12rem_7.5rem_8rem_auto] @4xl:px-5"
          >
            <div className="flex min-w-0 items-center gap-3 @max-2xl:col-span-2">
              <Avatar name={lead.name} />
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpen(lead)}
                  className="cursor-pointer text-left font-semibold wrap-anywhere after:absolute after:inset-0"
                >
                  {lead.name}
                </button>
                <p className="text-muted">{lead.assignedTo?.name ?? 'Unassigned'}</p>
              </div>
            </div>
            <div className="relative flex items-center gap-1 justify-self-start">
              <a href={`tel:${lead.phone}`} className="flex items-center gap-2 hover:underline">
                <Phone aria-hidden="true" className="size-4 shrink-0 text-brand-ink" />
                {lead.phone}
              </a>
              <a
                href={whatsAppLink(lead.phone)}
                target="_blank"
                rel="noreferrer"
                aria-label={`Chat with ${lead.name} on WhatsApp`}
                title="Chat on WhatsApp"
                className="grid size-9 place-items-center rounded-md text-brand-ink hover:bg-brand-soft"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
            <div className="@max-2xl:justify-self-end">
              <StatusBadge status={lead.status} />
            </div>
            <div>
              <FollowUpDay day={lead.followUpOn} />
            </div>
            <button
              type="button"
              aria-label={`Mark follow-up with ${lead.name} as done`}
              onClick={() => onDone(lead)}
              className="btn btn-secondary relative justify-self-end"
            >
              <Check aria-hidden="true" className="size-4" />
              Done
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FollowUpList
