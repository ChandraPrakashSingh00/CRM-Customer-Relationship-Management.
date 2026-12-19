import { SearchX, Users } from 'lucide-react'
import { useRequest } from '../../hooks/useRequest.js'
import { api } from '../../services/api.js'
import EmptyState from '../ui/EmptyState.jsx'
import ErrorMessage from '../ui/ErrorMessage.jsx'
import LeadTable from './LeadTable.jsx'
import StatusTabs from './StatusTabs.jsx'

// The table view of the leads page. `version` changes whenever leads were edited.
function LeadList({
  query,
  version,
  status,
  hasFilters,
  toolbar,
  addButton,
  employees,
  onParam,
  onChange,
  onOpen,
}) {
  const { data: result, error } = useRequest(api.getLeads, query, version)

  return (
    <>
      <ErrorMessage>{error}</ErrorMessage>

      <div className="panel overflow-hidden">
        <StatusTabs
          value={status}
          counts={result?.statusCounts}
          onChange={(value) => onParam('status', value)}
        />
        <div className="border-b border-line">{toolbar}</div>

        {!result && !error && <p className="p-5 text-sm text-muted">Loading leads…</p>}

        {result?.total === 0 &&
          (hasFilters ? (
            <EmptyState icon={SearchX} title="No leads match these filters">
              Try a different search, or clear the filters.
            </EmptyState>
          ) : (
            <EmptyState icon={Users} title="No leads yet" action={addButton}>
              Add your first lead, or import a list from Excel.
            </EmptyState>
          ))}

        {result?.total > 0 && (
          <LeadTable
            leads={result.leads}
            employees={employees}
            onChange={onChange}
            onOpen={onOpen}
          />
        )}

        {result?.pages > 1 && (
          <nav
            aria-label="Pages"
            className="flex items-center justify-between gap-3 border-t border-line p-3 text-sm"
          >
            <button
              type="button"
              disabled={result.page === 1}
              onClick={() => onParam('page', String(result.page - 1))}
              className="btn btn-secondary"
            >
              Previous
            </button>
            <span className="text-muted">
              Page {result.page} of {result.pages}
            </span>
            <button
              type="button"
              disabled={result.page === result.pages}
              onClick={() => onParam('page', String(result.page + 1))}
              className="btn btn-secondary"
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </>
  )
}

export default LeadList
