import { Download, Plus, SquareKanban, Table, Upload } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader.jsx'
import ImportDialog from '../components/leads/ImportDialog.jsx'
import LeadBoard from '../components/leads/LeadBoard.jsx'
import LeadDialog from '../components/leads/LeadDialog.jsx'
import LeadDrawer from '../components/leads/LeadDrawer.jsx'
import LeadFilters from '../components/leads/LeadFilters.jsx'
import LeadList from '../components/leads/LeadList.jsx'
import LostDialog from '../components/leads/LostDialog.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import ViewSwitch from '../components/ui/ViewSwitch.jsx'
import { useRequest } from '../hooks/useRequest.js'
import { api } from '../services/api.js'
import { countLeads } from '../utils/format.js'
import { downloadLeads } from '../utils/spreadsheet.js'

const VIEWS = [
  { value: '', label: 'List', icon: Table },
  { value: 'board', label: 'Board', icon: SquareKanban },
]

function LeadsPage({ onLeadsChanged }) {
  // The view and the filters live in the URL, so they survive a refresh and the back button.
  const [searchParams, setSearchParams] = useSearchParams()
  const param = (name) => searchParams.get(name) ?? ''
  const view = param('view')
  const isBoard = view === 'board'
  const status = param('status')
  const filters = {
    search: param('search'),
    source: param('source'),
    assignedTo: param('assignedTo'),
  }

  const team = useRequest(api.getEmployees)
  const employees = team.data ?? []

  // Counts the changes made here, so the list or board knows when to load again
  const [version, setVersion] = useState(0)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialog, setDialog] = useState('')
  const [openLead, setOpenLead] = useState(null)
  // While the reason for losing a lead is asked: { lead, answer(saved) }
  const [losing, setLosing] = useState(null)
  const [exporting, setExporting] = useState(false)

  function setParam(name, value) {
    // Read the live URL, because the search box calls this after a delay.
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(name, value)
    else params.delete(name)
    if (name !== 'page') params.delete('page')
    setSearchParams(params, { replace: name === 'search' })
  }

  function handleChanged() {
    setVersion((count) => count + 1)
    onLeadsChanged()
  }

  function finish(message) {
    setDialog('')
    setActionError('')
    setNotice(message)
    handleChanged()
  }

  // Resolves to whether the change was saved.
  async function handleChange(lead, changes) {
    setNotice('')
    setActionError('')
    if (changes.status === 'Lost') {
      return new Promise((answer) => setLosing({ lead, answer }))
    }
    try {
      await api.updateLead(lead._id, changes)
      finish(`${lead.name} updated.`)
      return true
    } catch (error) {
      setActionError(error.detail)
      return false
    }
  }

  function finishLosing(saved) {
    losing.answer(saved)
    setLosing(null)
    if (saved) finish(`${losing.lead.name} marked as lost.`)
  }

  function handleImported({ accepted, skipped }) {
    const rest = skipped.length > 0 ? ` ${countLeads(skipped.length)} skipped.` : ''
    finish(`${countLeads(accepted)} imported.${rest}`)
  }

  async function handleExport() {
    setNotice('')
    setActionError('')
    setExporting(true)
    try {
      // The board has no status filter, so a status left in the URL does not count there.
      const query = new URLSearchParams(isBoard ? filters : { ...filters, status })
      const leads = await api.exportLeads(query.toString())
      if (leads.length > 0) await downloadLeads(leads)
      setNotice(leads.length > 0 ? `${countLeads(leads.length)} exported.` : 'No leads to export.')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setExporting(false)
    }
  }

  const addButton = (
    <button type="button" onClick={() => setDialog('add')} className="btn btn-primary">
      <Plus aria-hidden="true" className="size-4" />
      Add lead
    </button>
  )

  const toolbar = (
    <LeadFilters
      filters={isBoard ? filters : { ...filters, status }}
      employees={employees}
      onChange={setParam}
      onClear={() => setSearchParams(view ? { view } : {})}
    />
  )

  return (
    <div className="space-y-4">
      <PageHeader
        title="Leads"
        subtitle={<span role="status">{notice || 'Add, assign and follow up your leads'}</span>}
        action={addButton}
        showSearch={false}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch views={VIEWS} value={view} onChange={(value) => setParam('view', value)} />
        <div className="flex gap-2">
          <button type="button" onClick={() => setDialog('import')} className="btn btn-secondary">
            <Upload aria-hidden="true" className="size-4" />
            Import
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="btn btn-secondary"
          >
            <Download aria-hidden="true" className="size-4" />
            {exporting ? 'Exporting…' : 'Export'}
          </button>
        </div>
      </div>

      <ErrorMessage>{actionError || team.error}</ErrorMessage>

      {isBoard ? (
        <>
          <div className="panel">{toolbar}</div>
          <LeadBoard
            query={new URLSearchParams(filters).toString()}
            version={version}
            onOpen={setOpenLead}
            onMove={handleChange}
            onShowAll={(column) =>
              setSearchParams({
                ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
                status: column,
              })
            }
          />
        </>
      ) : (
        <LeadList
          query={searchParams.toString()}
          version={version}
          status={status}
          hasFilters={Boolean(status) || Object.values(filters).some(Boolean)}
          toolbar={toolbar}
          addButton={addButton}
          employees={employees}
          onParam={setParam}
          onChange={handleChange}
          onOpen={setOpenLead}
        />
      )}

      {dialog === 'add' && (
        <LeadDialog
          employees={employees}
          onClose={() => setDialog('')}
          onSaved={(lead) => finish(`${lead.name} added.`)}
        />
      )}
      {dialog === 'import' && (
        <ImportDialog onClose={() => setDialog('')} onImported={handleImported} />
      )}
      {losing && (
        <LostDialog
          lead={losing.lead}
          onClose={() => finishLosing(false)}
          onSaved={() => finishLosing(true)}
        />
      )}
      {openLead && (
        <LeadDrawer
          lead={openLead}
          employees={employees}
          onClose={() => setOpenLead(null)}
          onChanged={handleChanged}
        />
      )}
    </div>
  )
}

export default LeadsPage
