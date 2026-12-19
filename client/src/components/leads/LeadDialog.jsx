import { useState } from 'react'
import { LEAD_SOURCES, LEAD_STATUSES, LOST_REASONS } from '../../constants.js'
import { api } from '../../services/api.js'
import { dayFromToday } from '../../utils/format.js'
import EmployeeSelect from '../employees/EmployeeSelect.jsx'
import Field from '../ui/Field.jsx'
import FormDialog from '../ui/FormDialog.jsx'

// Adds a new lead, or edits the one passed as `lead`.
function LeadDialog({ lead, employees, onClose, onSaved }) {
  const [status, setStatus] = useState(lead?.status ?? 'New')

  return (
    <FormDialog
      title={lead ? 'Edit lead' : 'Add lead'}
      submitLabel={lead ? 'Save changes' : 'Add lead'}
      save={(values) => (lead ? api.updateLead(lead._id, values) : api.createLead(values))}
      onSaved={onSaved}
      onClose={onClose}
    >
      {(errors) => (
        <>
          <Field label="Lead name" error={errors.name}>
            <input name="name" defaultValue={lead?.name} autoComplete="off" className="control" />
          </Field>
          <Field label="Phone number" error={errors.phone}>
            <input
              name="phone"
              type="tel"
              defaultValue={lead?.phone}
              autoComplete="off"
              className="control"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              name="email"
              type="email"
              defaultValue={lead?.email}
              autoComplete="off"
              className="control"
            />
          </Field>
          <Field label="Source" error={errors.source}>
            <select name="source" defaultValue={lead?.source ?? ''} className="control">
              <option value="" disabled>
                Choose a source
              </option>
              {LEAD_SOURCES.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </select>
          </Field>
          <Field label="Status" error={errors.status}>
            <select
              name="status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="control"
            >
              {LEAD_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </Field>
          {status === 'Lost' && (
            <Field label="Lost because (optional)" error={errors.lostReason}>
              <select name="lostReason" defaultValue={lead?.lostReason ?? ''} className="control">
                <option value="">No reason given</option>
                {LOST_REASONS.map((reason) => (
                  <option key={reason}>{reason}</option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Assigned to" error={errors.assignedTo}>
            <EmployeeSelect
              employees={employees}
              name="assignedTo"
              defaultValue={lead?.assignedTo?._id ?? ''}
              className="control"
            />
          </Field>
          <Field label="Follow-up date (optional)" error={errors.followUpOn}>
            <input
              name="followUpOn"
              type="date"
              min={dayFromToday()}
              defaultValue={lead?.followUpOn ?? ''}
              className="control"
            />
          </Field>
          <Field label="Deal value in ₹ (optional)" error={errors.dealValue}>
            <input
              name="dealValue"
              type="number"
              min="0"
              step="any"
              defaultValue={lead?.dealValue ?? ''}
              className="control"
            />
          </Field>
          {employees.length === 0 && (
            <p className="text-sm text-muted sm:col-span-2">
              Add people on the Employees page to assign leads to them.
            </p>
          )}
        </>
      )}
    </FormDialog>
  )
}

export default LeadDialog
