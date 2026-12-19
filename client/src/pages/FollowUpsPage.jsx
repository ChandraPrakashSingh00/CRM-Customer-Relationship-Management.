import { CalendarCheck, CalendarDays, List } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FollowUpCalendar from '../components/follow-ups/FollowUpCalendar.jsx'
import FollowUpList from '../components/follow-ups/FollowUpList.jsx'
import ReminderPanel from '../components/follow-ups/ReminderPanel.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import LeadDrawer from '../components/leads/LeadDrawer.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import ViewSwitch from '../components/ui/ViewSwitch.jsx'
import { useRequest } from '../hooks/useRequest.js'
import { api } from '../services/api.js'
import { numberFormat } from '../utils/format.js'

const VIEWS = [
  { value: '', label: 'List', icon: List },
  { value: 'calendar', label: 'Calendar', icon: CalendarDays },
]

function describe({ overdue, today, upcoming }) {
  if (overdue.length + today.length + upcoming.length === 0) return 'Nothing planned'
  const count = (list) => numberFormat.format(list.length)
  return `${count(overdue)} overdue, ${count(today)} today, ${count(upcoming)} upcoming`
}

function FollowUpsPage({ onLeadsChanged }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const view = searchParams.get('view') ?? ''
  const followUps = useRequest(api.getFollowUps)
  const team = useRequest(api.getEmployees)
  const [actionError, setActionError] = useState('')
  const [openLead, setOpenLead] = useState(null)
  const groups = followUps.data

  function handleChanged() {
    followUps.reload()
    onLeadsChanged()
  }

  // Resolves to whether the action was saved.
  async function run(action) {
    setActionError('')
    try {
      await action()
      handleChanged()
      return true
    } catch (error) {
      setActionError(error.detail)
      return false
    }
  }

  const handleDone = (lead) => run(() => api.completeFollowUp(lead._id))
  const handleMove = (lead, day) => run(() => api.updateLead(lead._id, { followUpOn: day }))

  const listProps = { onOpen: setOpenLead, onDone: handleDone }
  const sections = groups && [
    { title: 'Overdue', leads: groups.overdue },
    { title: 'Today', leads: groups.today },
    { title: 'Upcoming', leads: groups.upcoming },
  ]
  const isEmpty = groups && Object.values(groups).every((leads) => leads.length === 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Follow-ups"
        subtitle={<span role="status">{groups && describe(groups)}</span>}
        action={
          <ViewSwitch
            views={VIEWS}
            value={view}
            onChange={(value) => setSearchParams(value ? { view: value } : {})}
          />
        }
      />

      <ErrorMessage>{actionError || followUps.error || team.error}</ErrorMessage>
      {!groups && !followUps.error && <p className="text-sm text-muted">Loading follow-ups…</p>}

      {view === 'calendar' && groups && (
        <FollowUpCalendar groups={groups} onMove={handleMove} {...listProps} />
      )}

      {view !== 'calendar' && isEmpty && (
        <div className="panel">
          <EmptyState
            icon={CalendarCheck}
            title="No follow-ups planned"
            action={
              <Link to="/leads" className="btn btn-primary">
                Go to leads
              </Link>
            }
          >
            Open a lead and pick a follow-up date to see it here.
          </EmptyState>
        </div>
      )}

      {view !== 'calendar' && groups && !isEmpty && (
        <>
          <ReminderPanel />
          {sections.map(
            ({ title, leads }) =>
              leads.length > 0 && (
                <FollowUpList key={title} title={title} leads={leads} {...listProps} />
              ),
          )}
        </>
      )}

      {openLead && (
        <LeadDrawer
          lead={openLead}
          employees={team.data ?? []}
          onClose={() => setOpenLead(null)}
          onChanged={handleChanged}
        />
      )}
    </div>
  )
}

export default FollowUpsPage
