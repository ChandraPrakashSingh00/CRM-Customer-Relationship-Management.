import { CalendarDays, List, Megaphone, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import BarList from '../components/dashboard/BarList.jsx'
import GetStarted from '../components/dashboard/GetStarted.jsx'
import LeadsOverview from '../components/dashboard/LeadsOverview.jsx'
import LeadStatusPanel from '../components/dashboard/LeadStatusPanel.jsx'
import RecentLeads from '../components/dashboard/RecentLeads.jsx'
import SalesPanel from '../components/dashboard/SalesPanel.jsx'
import StatCards from '../components/dashboard/StatCards.jsx'
import TeamPanel from '../components/dashboard/TeamPanel.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import LeadDialog from '../components/leads/LeadDialog.jsx'
import LeadDrawer from '../components/leads/LeadDrawer.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Panel from '../components/ui/Panel.jsx'
import { STATUS_COLOR } from '../constants.js'
import { useRequest } from '../hooks/useRequest.js'
import { api } from '../services/api.js'

const todayFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' })

function DashboardPage({ onLeadsChanged }) {
  const { data: stats, error, reload } = useRequest(api.getDashboard)
  const [today] = useState(() => todayFormat.format(new Date()))
  const [adding, setAdding] = useState(false)
  const [openLead, setOpenLead] = useState(null)

  function handleChanged() {
    reload()
    onLeadsChanged()
  }

  function handleAdded() {
    setAdding(false)
    handleChanged()
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard"
        subtitle={
          <span className="inline-flex items-center gap-2">
            {today}
            <Link
              to="/follow-ups?view=calendar"
              aria-label="Open the follow-up calendar"
              className="rounded-sm hover:text-ink"
            >
              <CalendarDays aria-hidden="true" className="size-5" />
            </Link>
          </span>
        }
        action={
          stats?.totalLeads > 0 && (
            <button type="button" onClick={() => setAdding(true)} className="btn btn-primary">
              <Plus aria-hidden="true" className="size-4" />
              Add lead
            </button>
          )
        }
      />

      <ErrorMessage>{error}</ErrorMessage>
      {!stats && !error && <p className="text-sm text-muted">Loading dashboard…</p>}

      {stats?.totalLeads === 0 && (
        <GetStarted employeeCount={stats.team.length} onAddLead={() => setAdding(true)} />
      )}

      {stats?.totalLeads > 0 && (
        <>
          <StatCards
            totalLeads={stats.totalLeads}
            convertedLeads={stats.convertedLeads}
            unassignedLeads={stats.unassignedLeads}
            byDay={stats.byDay}
          />

          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-12">
            <LeadsOverview byDay={stats.byDay} className="@4xl:col-span-8" />
            <LeadStatusPanel
              byStatus={stats.byStatus}
              total={stats.totalLeads}
              className="@4xl:col-span-4"
            />

            <SalesPanel
              sales={stats.sales}
              convertedLeads={stats.convertedLeads}
              openLeads={stats.byStatus
                .filter(({ status }) => status !== 'Converted' && status !== 'Lost')
                .reduce((sum, { count }) => sum + count, 0)}
              className="@4xl:col-span-7"
            />
            <Panel
              title="Leads by status"
              icon={List}
              link={{ to: '/leads', label: 'View all' }}
              className="@4xl:col-span-5"
            >
              <BarList
                total={stats.totalLeads}
                rows={stats.byStatus.map(({ status, count }) => ({
                  label: status,
                  count,
                  to: `/leads?status=${encodeURIComponent(status)}`,
                  barClass: STATUS_COLOR[status],
                }))}
              />
            </Panel>

            <Panel title="Leads by source" icon={Megaphone} className="@4xl:col-span-5">
              <BarList
                total={stats.totalLeads}
                rows={stats.bySource.map(({ source, count }) => ({
                  label: source,
                  count,
                  to: `/leads?source=${encodeURIComponent(source)}`,
                  barClass: 'bg-brand',
                }))}
              />
            </Panel>
            <RecentLeads
              leads={stats.recentLeads}
              onOpen={setOpenLead}
              className="@4xl:col-span-7"
            />
            <TeamPanel team={stats.team} className="@4xl:col-span-12" />
          </div>
        </>
      )}

      {adding && (
        <LeadDialog
          employees={stats.team}
          onClose={() => setAdding(false)}
          onSaved={handleAdded}
        />
      )}
      {openLead && (
        <LeadDrawer
          lead={openLead}
          employees={stats.team}
          onClose={() => setOpenLead(null)}
          onChanged={handleChanged}
        />
      )}
    </div>
  )
}

export default DashboardPage
