import { IdCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { numberFormat, percentFormat } from '../../utils/format.js'
import Meter from '../ui/Meter.jsx'
import Panel from '../ui/Panel.jsx'

const ROWS = 5

// The employees with the most leads.
function TeamPanel({ team, className }) {
  const busiest = [...team].sort((a, b) => b.leads - a.leads).slice(0, ROWS)

  return (
    <Panel
      title="Leads by employee"
      icon={IdCard}
      link={{ to: '/employees', label: team.length > 0 ? 'View all employees' : 'Add employees' }}
      className={className}
    >
      {busiest.length === 0 ? (
        <p className="text-sm text-muted">Add employees to see who is handling which leads.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted [&>th]:pb-2 [&>th]:font-medium">
              <th scope="col">Employee</th>
              <th scope="col" className="pl-4 text-right">
                Leads
              </th>
              <th scope="col" className="pl-4 text-right">
                Converted
              </th>
              <th scope="col" className="w-1/3 pl-6 @max-xl:hidden">
                Conversion rate
              </th>
            </tr>
          </thead>
          <tbody>
            {busiest.map(({ _id, name, leads, converted }) => (
              <tr key={_id} className="[&>td]:border-t [&>td]:border-line [&>td]:py-2.5">
                <td className="wrap-anywhere">
                  <Link to={`/leads?assignedTo=${_id}`} className="font-medium hover:underline">
                    {name}
                  </Link>
                </td>
                <td className="pl-4 text-right tabular-nums">{numberFormat.format(leads)}</td>
                <td className="pl-4 text-right tabular-nums">{numberFormat.format(converted)}</td>
                <td className="pl-6 @max-xl:hidden">
                  {leads > 0 ? (
                    <div className="flex items-center gap-3">
                      <Meter value={converted / leads} className="flex-1" />
                      <span className="w-10 text-right tabular-nums">
                        {percentFormat.format(converted / leads)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted">No leads yet</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Panel>
  )
}

export default TeamPanel
