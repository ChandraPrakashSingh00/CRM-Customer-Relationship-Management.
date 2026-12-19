import { Bell, CalendarDays, ChevronDown, IdCard, Search, UserRound, UserX, X } from 'lucide-react'
import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DueContext } from '../../context/due.js'
import { numberFormat } from '../../utils/format.js'
import HeaderMenu from './HeaderMenu.jsx'

const SHORTCUTS = [
  { to: '/follow-ups?view=calendar', label: 'Follow-up calendar', icon: CalendarDays },
  { to: '/leads?assignedTo=unassigned', label: 'Unassigned leads', icon: UserX },
  { to: '/leads?status=Lost', label: 'Lost leads', icon: X },
  { to: '/employees', label: 'Manage employees', icon: IdCard },
]

function LeadSearch() {
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()
    const text = new FormData(event.currentTarget).get('search').trim()
    navigate(text ? `/leads?search=${encodeURIComponent(text)}` : '/leads')
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-56 @max-2xl:hidden @4xl:w-72">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        name="search"
        aria-label="Search all leads"
        placeholder="Search leads…"
        className="h-11 w-full rounded-full bg-ink/5 pr-4 pl-11 text-sm placeholder:text-muted"
      />
    </form>
  )
}

function DueMenu() {
  const due = useContext(DueContext)
  const total = due.overdue + due.today
  const rows = [
    { label: 'Overdue', count: due.overdue, className: 'text-danger' },
    { label: 'Today', count: due.today, className: '' },
  ]

  return (
    <HeaderMenu
      label={`Reminders, ${numberFormat.format(total)} due`}
      className="relative grid size-11 place-items-center rounded-full bg-white shadow-sm hover:bg-page"
      button={
        <>
          <Bell aria-hidden="true" className="size-5" />
          {total > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-danger px-1.5 text-center text-xs leading-5 font-semibold text-white"
            >
              {numberFormat.format(total)}
            </span>
          )}
        </>
      }
    >
      <p className="px-3 pt-2 pb-1 font-semibold">
        {total > 0 ? 'Follow-ups due' : 'Nothing is due today'}
      </p>
      {total > 0 && (
        <dl className="px-3 pb-1">
          {rows.map(({ label, count, className }) => (
            <div key={label} className="flex justify-between py-1">
              <dt className="text-muted">{label}</dt>
              <dd className={`font-semibold ${className}`}>{numberFormat.format(count)}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link
        to="/follow-ups"
        className="block rounded-md px-3 py-2 font-medium text-brand-ink hover:bg-page"
      >
        Open follow-ups
      </Link>
    </HeaderMenu>
  )
}

// There are no user accounts yet, so this holds shortcuts instead of a name and a photo.
function ShortcutMenu() {
  return (
    <HeaderMenu
      label="Shortcuts"
      className="flex min-h-11 items-center gap-1.5 rounded-full"
      button={
        <>
          <span className="grid size-10 place-items-center rounded-full bg-status-interested/15 text-status-interested">
            <UserRound aria-hidden="true" className="size-5.5" />
          </span>
          <ChevronDown aria-hidden="true" className="size-4" />
        </>
      }
    >
      <ul>
        {SHORTCUTS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-page">
              <Icon aria-hidden="true" className="size-4 text-muted" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </HeaderMenu>
  )
}

function HeaderTools({ showSearch }) {
  return (
    <div className="flex items-center gap-3">
      {showSearch && <LeadSearch />}
      <DueMenu />
      <ShortcutMenu />
    </div>
  )
}

export default HeaderTools
