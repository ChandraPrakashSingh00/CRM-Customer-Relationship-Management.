import {
  ArrowRight,
  CalendarClock,
  ChartColumn,
  ChevronsLeft,
  ChevronsRight,
  House,
  IdCard,
  Rocket,
  Users,
} from 'lucide-react'
import { useContext, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { DueContext } from '../../context/due.js'
import { LogoLetters, LogoMark } from './Logo.jsx'

const NAV_LINKS = [
  { to: '/', label: 'Dashboard', icon: House },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock },
  { to: '/reports', label: 'Reports', icon: ChartColumn },
  { to: '/employees', label: 'Employees', icon: IdCard },
]

const STORAGE_KEY = 'crm-sidebar-collapsed'

function Waves() {
  return (
    <svg
      viewBox="0 0 240 420"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 -z-10 w-60 max-md:hidden"
    >
      <defs>
        <linearGradient id="sidebar-wave" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f98200" stopOpacity="0.6" />
          <stop offset="0.6" stopColor="#b34700" stopOpacity="0.25" />
          <stop offset="1" stopColor="#b34700" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M240 0C150 36 170 120 90 150S0 260 0 330V420H60C40 330 120 250 170 190S210 70 240 60Z" fill="url(#sidebar-wave)" />
      <path d="M0 340C70 290 150 330 240 396V420H0Z" fill="#f98200" opacity="0.1" />
      <path d="M0 340C70 290 150 330 240 396" fill="none" stroke="#f98200" strokeOpacity="0.45" />
    </svg>
  )
}

function Promo() {
  return (
    <section className="mx-3 mb-2 rounded-md border border-white/15 bg-sidebar/70 p-4 text-center text-sm">
      <Rocket aria-hidden="true" className="mx-auto size-7 text-[#ffa11f]" />
      <h2 className="mt-2 font-semibold">Grow your business</h2>
      <p className="mt-1 text-xs leading-5 text-balance text-white/75">Track leads and boost sales with CRM</p>
      <Link to="/reports" className="btn btn-primary mt-3 min-h-9 shadow-none focus-visible:outline-white">
        View reports
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  )
}

// The navigation: a bar at the top on phones, a strip of icons on tablets,
// and on wide screens a sidebar that can be collapsed to that same strip.
function Sidebar() {
  const { overdue, today } = useContext(DueContext)
  const dueCount = overdue + today
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true')
  // Hides text in the strip of icons, but keeps it for screen readers.
  const stripHidden = collapsed ? 'md:sr-only' : 'md:max-xl:sr-only'

  function toggle() {
    localStorage.setItem(STORAGE_KEY, String(!collapsed))
    setCollapsed(!collapsed)
  }

  return (
    <header
      className={`sticky top-0 z-20 isolate bg-sidebar text-white md:flex md:h-dvh md:w-18 md:shrink-0 md:flex-col md:overflow-hidden ${
        collapsed ? '' : 'xl:w-60'
      }`}
    >
      <Waves />

      <Link
        to="/"
        aria-label="CRM, go to the dashboard"
        className="flex items-center gap-3 px-4 pt-3 focus-visible:outline-white md:py-5 md:-outline-offset-2"
      >
        <LogoMark className="size-8 shrink-0 md:size-10" />
        <span className={collapsed ? 'md:hidden' : 'md:max-xl:hidden'}>
          <LogoLetters className="h-4.5" />
          <span className="mt-1.5 block text-[0.6875rem] leading-4 whitespace-nowrap text-white/80 max-md:hidden">
            Manage • Grow • Success
          </span>
        </span>
      </Link>

      {/* Icons sit above the labels on phones, so all the links fit. */}
      <nav aria-label="Main" className="flex md:flex-1 md:flex-col md:gap-1 md:overflow-y-auto md:px-3 md:pt-1">
        {NAV_LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={label}
            className={({ isActive }) =>
              `group relative flex items-center whitespace-nowrap -outline-offset-2 focus-visible:outline-white max-md:flex-1 max-md:flex-col max-md:gap-1 max-md:border-b-2 max-md:pt-3 max-md:pb-2 max-md:text-xs max-md:font-medium md:min-h-12 md:shrink-0 md:gap-3 md:rounded-md md:px-3.5 md:text-[0.9375rem] ${
                isActive
                  ? 'max-md:border-brand md:bg-brand-gradient md:font-semibold'
                  : 'text-white/80 hover:text-white max-md:border-transparent md:hover:bg-white/8'
              }`
            }
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span className={stripHidden}>{label}</span>
            {to === '/follow-ups' && dueCount > 0 && (
              <span
                className={`min-w-5 rounded-full bg-danger px-1.5 text-center text-xs leading-5 font-semibold text-white max-md:absolute max-md:top-1 max-md:left-1/2 max-md:ml-1 md:group-aria-[current=page]:bg-white md:group-aria-[current=page]:text-danger ${
                  collapsed
                    ? 'md:absolute md:top-1 md:right-1'
                    : 'md:max-xl:absolute md:max-xl:top-1 md:max-xl:right-1 xl:ml-auto'
                }`}
              >
                {dueCount}
                <span className="sr-only"> due</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="hidden xl:[@media(min-height:44rem)]:block">
          <Promo />
        </div>
      )}

      <div className="hidden p-3 xl:block">
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-label="Sidebar"
          title={collapsed ? 'Expand sidebar' : undefined}
          onClick={toggle}
          className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md px-1.5 text-[0.9375rem] text-white/85 hover:bg-white/8 hover:text-white focus-visible:outline-white"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#7a3a08] text-white">
            {collapsed ? (
              <ChevronsRight aria-hidden="true" className="size-5" />
            ) : (
              <ChevronsLeft aria-hidden="true" className="size-5" />
            )}
          </span>
          {!collapsed && 'Collapse'}
        </button>
      </div>
    </header>
  )
}

export default Sidebar
