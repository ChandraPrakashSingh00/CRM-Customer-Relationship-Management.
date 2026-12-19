import { Search } from 'lucide-react'
import { LEAD_SOURCES } from '../../constants.js'
import SearchBox from '../ui/SearchBox.jsx'

// `filters` holds the current value of each filter; onChange gets a name and a value.
function LeadFilters({ filters, employees, onChange, onClear }) {
  return (
    <div className="grid grid-cols-2 gap-2 p-3 @4xl:grid-cols-[2fr_1fr_1fr_auto]">
      <div className="relative col-span-2 @4xl:col-span-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 size-4 text-muted"
        />
        <SearchBox
          value={filters.search}
          onChange={(value) => onChange('search', value)}
          aria-label="Search leads"
          placeholder="Search name, phone or email"
          className="control pl-9"
        />
      </div>
      <select
        aria-label="Filter by source"
        value={filters.source}
        onChange={(event) => onChange('source', event.target.value)}
        className="control"
      >
        <option value="">All sources</option>
        {LEAD_SOURCES.map((source) => (
          <option key={source}>{source}</option>
        ))}
      </select>
      <select
        aria-label="Filter by employee"
        value={filters.assignedTo}
        onChange={(event) => onChange('assignedTo', event.target.value)}
        className="control"
      >
        <option value="">All employees</option>
        <option value="unassigned">Unassigned</option>
        {employees.map((employee) => (
          <option key={employee._id} value={employee._id}>
            {employee.name}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={!Object.values(filters).some(Boolean)}
        onClick={onClear}
        className="btn btn-secondary col-span-2 @4xl:col-span-1"
      >
        Clear filters
      </button>
    </div>
  )
}

export default LeadFilters
