import { dateFormat, rupeeFormat } from '../../utils/format.js'
import EmployeeSelect from '../employees/EmployeeSelect.jsx'
import FollowUpDay from '../follow-ups/FollowUpDay.jsx'
import Avatar from '../ui/Avatar.jsx'
import StatusSelect from './StatusSelect.jsx'

const COLUMNS = [
  { label: 'Lead' },
  { label: 'Contact' },
  { label: 'Status' },
  { label: 'Assigned to' },
  { label: 'Follow-up' },
  { label: 'Deal value', className: 'text-right' },
  { label: 'Added', className: 'hidden @6xl:table-cell' },
]

// A table on wide screens; each row stacks into a card on narrow ones.
// The name button covers its whole row, and the other controls sit above it.
function LeadTable({ leads, employees, onChange, onOpen }) {
  return (
    <table className="block w-full text-left text-sm @4xl:table">
      <thead className="hidden @4xl:table-header-group">
        <tr className="border-b border-line bg-page/60">
          {COLUMNS.map(({ label, className = '' }) => (
            <th
              key={label}
              scope="col"
              className={`px-3 py-2.5 font-medium text-muted first:pl-5 last:pr-5 ${className}`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block divide-y divide-line @4xl:table-row-group">
        {leads.map((lead) => (
          <tr
            key={lead._id}
            className="relative grid grid-cols-2 items-center gap-3 p-4 hover:bg-page/60 @4xl:table-row @4xl:[&>td]:px-3 @4xl:[&>td]:py-3 @4xl:[&>td:first-child]:pl-5 @4xl:[&>td:last-child]:pr-5"
          >
            <td className="col-span-2">
              <div className="flex items-center gap-3">
                <Avatar name={lead.name} />
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpen(lead)}
                    className="cursor-pointer text-left font-semibold wrap-anywhere after:absolute after:inset-0"
                  >
                    {lead.name}
                  </button>
                  <p className="text-muted">{lead.source}</p>
                </div>
              </div>
            </td>
            <td className="col-span-2 wrap-anywhere @4xl:min-w-48">
              <a href={`tel:${lead.phone}`} className="relative hover:underline">
                {lead.phone}
              </a>
              <br />
              <a href={`mailto:${lead.email}`} className="relative text-muted hover:underline">
                {lead.email}
              </a>
            </td>
            <td>
              <StatusSelect lead={lead} onChange={(changes) => onChange(lead, changes)} />
            </td>
            <td>
              <EmployeeSelect
                employees={employees}
                aria-label={`Employee assigned to ${lead.name}`}
                value={lead.assignedTo?._id ?? ''}
                onChange={(event) => onChange(lead, { assignedTo: event.target.value })}
                className="control relative @4xl:min-w-36"
              />
            </td>
            <td className="whitespace-nowrap">
              <span className="block text-muted @4xl:hidden">Follow-up</span>
              <FollowUpDay day={lead.followUpOn} />
            </td>
            <td className="whitespace-nowrap tabular-nums @4xl:text-right">
              <span className="block text-muted @4xl:hidden">Deal value</span>
              {typeof lead.dealValue === 'number' ? (
                <span className="font-medium">{rupeeFormat.format(lead.dealValue)}</span>
              ) : (
                <span className="text-muted">Not set</span>
              )}
            </td>
            <td className="hidden whitespace-nowrap text-muted @6xl:table-cell">
              {dateFormat.format(new Date(lead.createdAt))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default LeadTable
