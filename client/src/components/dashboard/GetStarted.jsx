import { Link } from 'react-router-dom'
import { numberFormat } from '../../utils/format.js'

function Step({ number, title, children, action }) {
  return (
    <li className="flex flex-col items-start rounded-md bg-white p-5">
      <p className="text-sm text-muted">Step {number}</p>
      <h3 className="mt-1 text-lg font-semibold">{title}</h3>
      <p className="mt-1 mb-5 text-sm text-muted">{children}</p>
      <div className="mt-auto">{action}</div>
    </li>
  )
}

// Shown instead of the figures until the first lead exists.
function GetStarted({ employeeCount, onAddLead }) {
  const hasEmployees = employeeCount > 0

  return (
    <section className="rounded-lg bg-brand-soft p-5 sm:p-8">
      <h2 className="text-3xl font-semibold text-balance">Set up your CRM in two steps</h2>
      <p className="mt-2 text-muted">
        Your totals and charts appear here after the first lead.
      </p>

      <ol className="mt-8 grid gap-4 @2xl:grid-cols-2">
        <Step
          number={1}
          title="Add your employees"
          action={
            <Link
              to="/employees"
              className={`btn ${hasEmployees ? 'btn-secondary' : 'btn-primary'}`}
            >
              {hasEmployees ? 'Add more employees' : 'Add employees'}
            </Link>
          }
        >
          {hasEmployees
            ? `Done. ${numberFormat.format(employeeCount)} added so far.`
            : 'The people who will follow up with your leads.'}
        </Step>
        <Step
          number={2}
          title="Add your first lead"
          action={
            <button
              type="button"
              onClick={onAddLead}
              className={`btn ${hasEmployees ? 'btn-primary' : 'btn-secondary'}`}
            >
              Add lead
            </button>
          }
        >
          Save the name, phone number, email and source, then assign it to an employee.
        </Step>
      </ol>
    </section>
  )
}

export default GetStarted
