import { UserPlus } from 'lucide-react'
import { formatPastDay } from '../../utils/format.js'
import StatusBadge from '../leads/StatusBadge.jsx'
import Panel from '../ui/Panel.jsx'

function RecentLeads({ leads, onOpen, className }) {
  return (
    <Panel
      title="Recent leads"
      icon={UserPlus}
      link={{ to: '/leads', label: 'View all leads' }}
      className={className}
    >
      <ul className="-my-1">
        {leads.map((lead) => (
          <li key={lead._id}>
            <button
              type="button"
              aria-label={`Open ${lead.name}`}
              onClick={() => onOpen(lead)}
              className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-4 rounded-md px-2 py-2 text-left text-sm hover:bg-page"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{lead.name}</span>
                <span className="block truncate text-muted">
                  {lead.source}, added {formatPastDay(lead.createdAt)}
                </span>
              </span>
              <span className="hidden w-32 truncate text-muted @xl:block">
                {lead.assignedTo?.name ?? 'Unassigned'}
              </span>
              <span className="w-28">
                <StatusBadge status={lead.status} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default RecentLeads
