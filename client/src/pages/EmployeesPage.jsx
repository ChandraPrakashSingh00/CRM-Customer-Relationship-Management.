import { Plus, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import EmployeeDialog from '../components/employees/EmployeeDialog.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Meter from '../components/ui/Meter.jsx'
import { useRequest } from '../hooks/useRequest.js'
import { api } from '../services/api.js'
import { numberFormat, percentFormat } from '../utils/format.js'

function Figure({ label, value }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
    </div>
  )
}

function EmployeeCard({ employee, onRemove }) {
  const { _id, name, email, leads, converted } = employee
  const rate = leads > 0 ? converted / leads : 0

  return (
    <li className="panel flex flex-col p-5">
      <div className="flex items-center gap-3">
        <Avatar name={name} className="size-12" />
        <div className="min-w-0 wrap-anywhere">
          <h2 className="font-semibold">{name}</h2>
          <a href={`mailto:${email}`} className="text-sm text-muted hover:underline">
            {email}
          </a>
        </div>
      </div>

      <dl className="mt-5 mb-3 grid grid-cols-3 gap-3">
        <Figure label="Leads" value={numberFormat.format(leads)} />
        <Figure label="Converted" value={numberFormat.format(converted)} />
        <Figure label="Rate" value={leads > 0 ? percentFormat.format(rate) : '–'} />
      </dl>
      <Meter value={rate} />

      <div className="mt-auto flex items-center justify-between pt-5 text-sm font-medium">
        <Link to={`/leads?assignedTo=${_id}`} className="py-2 text-brand-ink hover:underline">
          View leads<span className="sr-only"> of {name}</span>
        </Link>
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={() => onRemove(employee)}
          className="cursor-pointer py-2 text-danger hover:underline"
        >
          Remove
        </button>
      </div>
    </li>
  )
}

function EmployeesPage() {
  const { data: employees, error, reload } = useRequest(api.getEmployees)
  const [actionError, setActionError] = useState('')
  const [adding, setAdding] = useState(false)

  function handleAdded() {
    setAdding(false)
    reload()
  }

  async function handleRemove(employee) {
    if (!window.confirm(`Remove ${employee.name}?`)) return
    setActionError('')
    try {
      await api.deleteEmployee(employee._id)
      reload()
    } catch (requestError) {
      setActionError(requestError.detail)
    }
  }

  const addButton = (
    <button type="button" onClick={() => setAdding(true)} className="btn btn-primary">
      <Plus aria-hidden="true" className="size-4" />
      Add employee
    </button>
  )

  return (
    <div className="space-y-4">
      <PageHeader
        title="Employees"
        subtitle={
          employees &&
          `${numberFormat.format(employees.length)} ${employees.length === 1 ? 'person' : 'people'}`
        }
        action={addButton}
      />

      <ErrorMessage>{actionError || error}</ErrorMessage>
      {!employees && !error && <p className="text-sm text-muted">Loading employees…</p>}

      {employees?.length === 0 && (
        <div className="panel">
          <EmptyState icon={UserPlus} title="No employees yet" action={addButton}>
            Add the people who will follow up with your leads.
          </EmptyState>
        </div>
      )}

      {employees?.length > 0 && (
        <ul className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
          {employees.map((employee) => (
            <EmployeeCard key={employee._id} employee={employee} onRemove={handleRemove} />
          ))}
        </ul>
      )}

      {adding && <EmployeeDialog onClose={() => setAdding(false)} onSaved={handleAdded} />}
    </div>
  )
}

export default EmployeesPage
