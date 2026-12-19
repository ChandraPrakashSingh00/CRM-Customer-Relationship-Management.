import { Mail, MessageCircle, Pencil, Phone, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useRequest } from '../../hooks/useRequest.js'
import { api } from '../../services/api.js'
import { formatPastDay, rupeeFormat } from '../../utils/format.js'
import { whatsAppLink } from '../../utils/whatsapp.js'
import EmployeeSelect from '../employees/EmployeeSelect.jsx'
import FollowUpPlanner from '../follow-ups/FollowUpPlanner.jsx'
import Dialog from '../ui/Dialog.jsx'
import ErrorMessage from '../ui/ErrorMessage.jsx'
import LeadDialog from './LeadDialog.jsx'
import LeadHistory from './LeadHistory.jsx'
import LostDialog from './LostDialog.jsx'
import StatusSelect from './StatusSelect.jsx'

// Everything about one lead. Calls onChanged after each saved change.
function LeadDrawer({ lead: initialLead, employees, onClose, onChanged }) {
  const [lead, setLead] = useState(initialLead)
  // The dialog open on top of the drawer: 'edit', 'lost' or none
  const [dialog, setDialog] = useState('')
  const [error, setError] = useState('')
  const history = useRequest(api.getActivities, lead._id)

  async function run(action) {
    setError('')
    try {
      await action()
    } catch (requestError) {
      setError(requestError.detail)
    }
  }

  function handleSaved(savedLead) {
    setDialog('')
    setLead(savedLead)
    history.reload()
    onChanged()
  }

  const update = (changes) => run(async () => handleSaved(await api.updateLead(lead._id, changes)))

  function handleStatusChange(changes) {
    if (changes.status === 'Lost') setDialog('lost')
    else update(changes)
  }

  function handleAddNote(event) {
    event.preventDefault()
    const form = event.currentTarget
    run(async () => {
      await api.addNote(lead._id, new FormData(form).get('text'))
      form.reset()
      history.reload()
    })
  }

  function handleDelete() {
    if (!window.confirm(`Delete ${lead.name} and all its notes? This cannot be undone.`)) return
    run(async () => {
      await api.deleteLead(lead._id)
      onChanged()
      onClose()
    })
  }

  return (
    <>
      <Dialog variant="drawer" title={lead.name} onClose={onClose}>
        <p className="text-sm text-muted">
          {lead.source}, added {formatPastDay(lead.createdAt)}
        </p>

        <div className="mt-4 space-y-5">
          <ErrorMessage>{error}</ErrorMessage>

          <div className="grid gap-2 text-sm">
            <a href={`tel:${lead.phone}`} className="contact-link">
              <Phone aria-hidden="true" className="size-4 shrink-0 text-brand-ink" />
              {lead.phone}
            </a>
            <a
              href={whatsAppLink(lead.phone)}
              target="_blank"
              rel="noreferrer"
              className="contact-link"
            >
              <MessageCircle aria-hidden="true" className="size-4 shrink-0 text-brand-ink" />
              Chat on WhatsApp
            </a>
            <a href={`mailto:${lead.email}`} className="contact-link">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-brand-ink" />
              {lead.email}
            </a>
          </div>

          <dl className="grid grid-cols-[7rem_1fr] items-baseline gap-y-4 border-y border-line py-5 text-sm">
            <dt className="text-muted">Status</dt>
            <dd>
              <StatusSelect lead={lead} onChange={handleStatusChange} />
            </dd>
            {lead.status === 'Lost' && (
              <>
                <dt className="text-muted">Lost because</dt>
                <dd className={lead.lostReason ? 'font-semibold' : 'text-muted'}>
                  {lead.lostReason ?? 'No reason given'}
                </dd>
              </>
            )}
            <dt className="text-muted">Deal value</dt>
            <dd className={typeof lead.dealValue === 'number' ? 'font-semibold' : 'text-muted'}>
              {typeof lead.dealValue === 'number' ? rupeeFormat.format(lead.dealValue) : 'Not set'}
            </dd>
            <dt className="text-muted">Assigned to</dt>
            <dd>
              <EmployeeSelect
                employees={employees}
                aria-label={`Employee assigned to ${lead.name}`}
                value={lead.assignedTo?._id ?? ''}
                onChange={(event) => update({ assignedTo: event.target.value })}
                className="control"
              />
            </dd>
            <dt className="text-muted">Follow-up</dt>
            <dd>
              <FollowUpPlanner key={lead.followUpOn} lead={lead} onChange={update} />
            </dd>
          </dl>

          <section>
            <h3 className="font-semibold">Notes and history</h3>
            <form onSubmit={handleAddNote} className="mt-3">
              <textarea
                name="text"
                aria-label="New note"
                placeholder="What did you discuss? What happens next?"
                rows={3}
                maxLength={2000}
                required
                className="control block py-2"
              />
              <button type="submit" className="btn btn-primary mt-2">
                Add note
              </button>
            </form>
            <ErrorMessage>{history.error}</ErrorMessage>
            {history.data && <LeadHistory activities={history.data} lead={lead} />}
          </section>

          <div className="flex gap-2 border-t border-line pt-5">
            <button type="button" onClick={() => setDialog('edit')} className="btn btn-secondary">
              <Pencil aria-hidden="true" className="size-4" />
              Edit details
            </button>
            <button type="button" onClick={handleDelete} className="btn btn-danger">
              <Trash2 aria-hidden="true" className="size-4" />
              Delete lead
            </button>
          </div>
        </div>
      </Dialog>

      {dialog === 'edit' && (
        <LeadDialog
          lead={lead}
          employees={employees}
          onClose={() => setDialog('')}
          onSaved={handleSaved}
        />
      )}
      {dialog === 'lost' && (
        <LostDialog lead={lead} onClose={() => setDialog('')} onSaved={handleSaved} />
      )}
    </>
  )
}

export default LeadDrawer
