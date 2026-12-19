import { LOST_REASONS } from '../../constants.js'
import { api } from '../../services/api.js'
import FormDialog from '../ui/FormDialog.jsx'

// Asks why a lead was lost before saving the status. The answer is optional.
function LostDialog({ lead, onClose, onSaved }) {
  return (
    <FormDialog
      title={`Mark ${lead.name} as lost`}
      submitLabel="Mark as lost"
      save={(values) => api.updateLead(lead._id, { status: 'Lost', ...values })}
      onSaved={onSaved}
      onClose={onClose}
    >
      {() => (
        <fieldset className="sm:col-span-2">
          <legend className="text-sm text-muted">
            Why did it not work out? The answers add up in your reports.
          </legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {LOST_REASONS.map((reason) => (
              <label
                key={reason}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line px-3 text-sm font-medium hover:bg-page has-checked:border-brand-ink has-checked:bg-brand-soft"
              >
                <input type="radio" name="lostReason" value={reason} className="accent-brand-ink" />
                {reason}
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">A planned follow-up is removed.</p>
        </fieldset>
      )}
    </FormDialog>
  )
}

export default LostDialog
