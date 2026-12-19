import { DndContext, DragOverlay, useDraggable, useDroppable } from '@dnd-kit/core'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { STATUS_COLOR, STATUS_TINT } from '../../constants.js'
import { useDragSensors } from '../../hooks/useDragSensors.js'
import { dayFromToday, formatMonth, toDayKey } from '../../utils/format.js'
import FollowUpList from './FollowUpList.jsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MAX_CHIPS = 3
const longDayFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const formatLongDay = (day) => longDayFormat.format(new Date(`${day}T00:00`))

// The weeks that cover a "YYYY-MM" month, each as seven day keys from Sunday on.
function listWeeks(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  const offset = new Date(year, monthNumber - 1, 1).getDay()
  const dayCount = new Date(year, monthNumber, 0).getDate()
  return Array.from({ length: Math.ceil((offset + dayCount) / 7) }, (_, week) =>
    WEEKDAYS.map((_, weekday) =>
      toDayKey(new Date(year, monthNumber - 1, week * 7 + weekday + 1 - offset)),
    ),
  )
}

function shiftMonth(month, offset) {
  const [year, monthNumber] = month.split('-').map(Number)
  return toDayKey(new Date(year, monthNumber - 1 + offset, 1)).slice(0, 7)
}

function Chip({ lead, isOverdue, onOpen }) {
  return (
    <button
      type="button"
      title={lead.name}
      onClick={() => onOpen?.(lead)}
      className={`flex w-full cursor-grab items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs font-medium select-none hover:brightness-95 ${
        isOverdue ? 'bg-danger/10 text-danger' : STATUS_TINT[lead.status]
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${isOverdue ? 'bg-danger' : STATUS_COLOR[lead.status]}`}
      />
      <span className="truncate">{lead.name}</span>
    </button>
  )
}

// Dragging needs a pointer; with a keyboard, the date is changed in the opened lead.
function DraggableChip({ lead, isOverdue, onOpen }) {
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: lead._id, data: { lead } })
  return (
    <li ref={setNodeRef} {...listeners} className={isDragging ? 'opacity-40' : ''}>
      <Chip lead={lead} isOverdue={isOverdue} onOpen={onOpen} />
    </li>
  )
}

function Day({ day, month, leads, isSelected, onSelect, onOpen }) {
  const today = dayFromToday()
  const isPast = day < today
  const isOutside = !day.startsWith(month)
  const { setNodeRef, isOver } = useDroppable({ id: day, disabled: isPast })
  // "+1 more" would take the room of the lead it hides.
  const shown = leads.length > MAX_CHIPS ? leads.slice(0, MAX_CHIPS - 1) : leads

  return (
    <td
      ref={setNodeRef}
      className={`relative h-14 border-line p-1 align-top not-last:border-r @3xl:h-30 ${
        isSelected ? 'inset-ring-2 inset-ring-brand-ink' : ''
      } ${isOver ? 'bg-brand/15' : isOutside ? 'bg-page/70' : ''}`}
    >
      {/* Covers the whole cell; the chips sit above it. */}
      <button
        type="button"
        aria-label={`${formatLongDay(day)}, ${leads.length} ${leads.length === 1 ? 'follow-up' : 'follow-ups'}`}
        aria-pressed={isSelected}
        onClick={() => onSelect(day)}
        className="flex w-full cursor-pointer justify-center after:absolute after:inset-0 @3xl:justify-start"
      >
        <span
          className={`grid size-7 place-items-center rounded-full text-sm tabular-nums ${
            day === today ? 'bg-brand-gradient font-semibold text-white' : isOutside || isPast ? 'text-muted' : ''
          }`}
        >
          {Number(day.slice(8))}
        </span>
      </button>

      {leads.length > 0 && (
        <>
          <span
            aria-hidden="true"
            className={`mx-auto mt-0.5 block w-fit rounded-full px-1.5 text-xs leading-4 font-semibold @3xl:hidden ${
              isPast ? 'bg-danger text-white' : 'bg-brand/15 text-brand-ink'
            }`}
          >
            {leads.length}
          </span>
          <ul className="relative mt-1 hidden space-y-1 @3xl:block">
            {shown.map((lead) => (
              <DraggableChip key={lead._id} lead={lead} isOverdue={isPast} onOpen={onOpen} />
            ))}
          </ul>
          {leads.length > shown.length && (
            <span
              aria-hidden="true"
              className="mt-1 hidden px-1.5 text-xs font-medium text-muted @3xl:block"
            >
              +{leads.length - shown.length} more
            </span>
          )}
        </>
      )}
    </td>
  )
}

// Follow-ups by day. `groups` is the answer of api.getFollowUps;
// onMove(lead, day) resolves to whether the new day was saved.
function FollowUpCalendar({ groups, onOpen, onDone, onMove }) {
  const today = dayFromToday()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selectedDay, setSelectedDay] = useState(today)
  const [dragged, setDragged] = useState(null)
  // A move still being saved. It applies to `base` only, so fresh data replaces it.
  const [pending, setPending] = useState({ base: null, lead: null, day: '' })
  const sensors = useDragSensors()

  const leadsByDay = new Map()
  for (const lead of Object.values(groups).flat()) {
    const isMoving = pending.base === groups && pending.lead._id === lead._id
    const shown = isMoving ? { ...lead, followUpOn: pending.day } : lead
    leadsByDay.set(shown.followUpOn, [...(leadsByDay.get(shown.followUpOn) ?? []), shown])
  }
  const selectedLeads = leadsByDay.get(selectedDay) ?? []

  function goTo(nextMonth) {
    setMonth(nextMonth)
    setSelectedDay(today.startsWith(nextMonth) ? today : `${nextMonth}-01`)
  }

  async function handleDragEnd({ active, over }) {
    setDragged(null)
    const { lead } = active.data.current
    if (!over || over.id === lead.followUpOn) return
    setPending({ base: groups, lead, day: over.id })
    setSelectedDay(over.id)
    const saved = await onMove(lead, over.id)
    if (!saved) setPending({ base: null, lead: null, day: '' })
  }

  return (
    <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line p-3">
          <h2 aria-live="polite" className="pl-2 text-lg font-semibold">
            {formatMonth(month)}
          </h2>
          <div className="flex gap-2">
            <button type="button" onClick={() => goTo(today.slice(0, 7))} className="btn btn-secondary">
              Today
            </button>
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => goTo(shiftMonth(month, -1))}
              className="btn btn-secondary px-2.5"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => goTo(shiftMonth(month, 1))}
              className="btn btn-secondary px-2.5"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          onDragStart={({ active }) => setDragged(active.data.current.lead)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setDragged(null)}
        >
          <table className="w-full table-fixed border-collapse">
            <thead>
              <tr>
                {WEEKDAYS.map((weekday) => (
                  <th key={weekday} scope="col" className="py-2 text-xs font-medium text-muted">
                    {weekday}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listWeeks(month).map((week) => (
                <tr key={week[0]} className="border-t border-line">
                  {week.map((day) => (
                    <Day
                      key={day}
                      day={day}
                      month={month}
                      leads={leadsByDay.get(day) ?? []}
                      isSelected={day === selectedDay}
                      onSelect={setSelectedDay}
                      onOpen={onOpen}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {createPortal(
            <DragOverlay>
              {dragged && (
                <div className="rounded bg-white shadow-md">
                  <Chip lead={dragged} isOverdue={false} />
                </div>
              )}
            </DragOverlay>,
            document.body,
          )}
        </DndContext>
      </div>

      {selectedLeads.length > 0 ? (
        <FollowUpList
          title={formatLongDay(selectedDay)}
          leads={selectedLeads}
          onOpen={onOpen}
          onDone={onDone}
        />
      ) : (
        <section>
          <h2 className="mb-2 font-semibold">{formatLongDay(selectedDay)}</h2>
          <p className="panel p-5 text-sm text-muted">No follow-ups on this day.</p>
        </section>
      )}
    </div>
  )
}

export default FollowUpCalendar
