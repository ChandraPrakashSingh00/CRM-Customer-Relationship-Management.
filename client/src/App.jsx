import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar.jsx'
import { DueContext } from './context/due.js'
import { useRequest } from './hooks/useRequest.js'
import DashboardPage from './pages/DashboardPage.jsx'
import EmployeesPage from './pages/EmployeesPage.jsx'
import FollowUpsPage from './pages/FollowUpsPage.jsx'
import LeadsPage from './pages/LeadsPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import { api } from './services/api.js'

const NOTHING_DUE = { overdue: 0, today: 0 }

// The soft orange shapes behind the page header.
function Glow() {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-64 overflow-hidden">
      <div className="absolute -top-44 left-1/4 h-72 w-[34rem] rounded-full bg-linear-to-br from-[#ff9d2e]/30 to-transparent" />
      <div className="absolute -top-36 left-1/3 size-60 rounded-full bg-linear-to-br from-[#ff9d2e]/45 to-[#ffc98a]/25" />
    </div>
  )
}

function App() {
  const { pathname } = useLocation()
  // Counted again on every page change; pages call reload after editing a lead.
  const { data: due, reload: reloadDue } = useRequest(api.getDueCount, pathname)

  return (
    <DueContext value={due ?? NOTHING_DUE}>
      <div className="md:flex">
        <Sidebar />

        {/* Pages lay themselves out by the width left next to the sidebar, not the window. */}
        <div className="relative isolate min-w-0 flex-1">
          <Glow />
          <main className="@container mx-auto w-full max-w-[96rem] px-4 py-6 sm:px-6">
            <Routes>
              <Route path="/" element={<DashboardPage onLeadsChanged={reloadDue} />} />
              <Route path="/leads" element={<LeadsPage onLeadsChanged={reloadDue} />} />
              <Route path="/follow-ups" element={<FollowUpsPage onLeadsChanged={reloadDue} />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </DueContext>
  )
}

export default App
