import { DndContext, DragOverlay, useDraggable, useDroppable } from '@dnd-kit/core'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { STATUS_COLOR } from '../../constants.js'
import { useDragSensors } from '../../hooks/useDragSensors.js'
import { useRequest } from '../../hooks/useRequest.js'
import { api } from '../../services/api.js'
import { numberFormat, rupeeFormat } from '../../utils/format.js'
import FollowUpDay from '../follow-ups/FollowUpDay.jsx'
import Avatar from '../ui/Avatar.jsx'
import ErrorMessage from '../ui/ErrorMessage.jsx'

function LeadCard({ lead, onOpen }) {
  return (
    <div className="panel relative cursor-grab p-3 text-sm shadow-xs select-none hover:border-brand-ink/40">
      <button
        type="button"
        onClick={() => onOpen?.(lead)}
        className="cursor-pointer text-left font-semibold wrap-anywhere after:absolute after:inset-0"
      >
        {lead.name}
      </button>
      <p className="text-muted">{lead.source}</p>
      {typeof lead.dealValue === 'number' && (
        <p className="mt-2 font-medium">{rupeeFormat.format(lead.dealValue)}</p>
      )}
      <div className="mt-2 flex min-h-7 items-center justify-between gap-2">
        {lead.followUpOn ? <FollowUpDay day={lead.followUpOn} /> : <span />}
        {lead.assignedTo && (
          <span title={`Assigned to ${lead.assignedTo.name}`} className="relative">
            <span className="sr-only">Assigned to {lead.assignedTo.name}</span>
            <Avatar name={lead.assignedTo.name} className="size-7 text-xs" />
          </span>
        )}
      </div>
    </div>
  )
}

// Dragging needs a pointer; with a keyboard, the status is changed in the opened lead.
function DraggableCard({ lead, onOpen }) {
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: lead._id, data: { lead } })
  return (
    <li ref={setNodeRef} {...listeners} className={isDragging ? 'opacity-40' : ''}>
      <LeadCard lead={lead} onOpen={onOpen} />
    </li>
  )
}

function BoardColumn({ column, onOpen, onShowAll }) {
  const { status, count, value, leads } = column
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section
      ref={setNodeRef}
      aria-label={status}
      className={`flex min-h-64 flex-col rounded-lg p-3 ${
        isOver ? 'bg-brand/15 outline-2 outline-brand-ink' : 'bg-line/50'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-2 px-1">
        <span aria-hidden="true" className={`size-2.5 rounded-full ${STATUS_COLOR[status]}`} />
        <h2 className="font-semibold">{status}</h2>
        <span className="ml-auto text-sm text-muted">{numberFormat.format(count)}</span>
        <span className="w-full text-sm font-medium">{rupeeFormat.format(value)}</span>
      </div>

      <ul className="mt-3 space-y-2">
        {leads.map((lead) => (
          <DraggableCard key={lead._id} lead={lead} onOpen={onOpen} />
        ))}
      </ul>
      {count === 0 && <p className="px-1 text-sm text-muted">No leads here</p>}
      {count > leads.length && (
        <button
          type="button"
          onClick={() => onShowAll(status)}
          className="mt-3 cursor-pointer px-1 py-2 text-left text-sm font-medium text-brand-ink hover:underline"
        >
          Show all {numberFormat.format(count)} in the list
        </button>
      )}
    </section>
  )
}

// The columns as they will be once the server has saved this move.
function applyMove(columns, { lead, status }) {
  const value = lead.dealValue ?? 0
  return columns.map((column) => {
    if (column.status === lead.status) {
      return {
        ...column,
        count: column.count - 1,
        value: column.value - value,
        leads: column.leads.filter(({ _id }) => _id !== lead._id),
      }
    }
    if (column.status === status) {
      return {
        ...column,
        count: column.count + 1,
        value: column.value + value,
        leads: [{ ...lead, status }, ...column.leads],
      }
    }
    return column
  })
}

// The Kanban view of the leads page. `version` changes whenever leads were edited.
function LeadBoard({ query, version, onOpen, onMove, onShowAll }) {
  const { data, error } = useRequest(api.getBoard, query, version)
  const [dragged, setDragged] = useState(null)
  // Moves still being saved. They apply to `base` only, so fresh data replaces them.
  const [pending, setPending] = useState({ base: null, moves: [] })

  const sensors = useDragSensors()

  if (!data) {
    return error ? (
      <ErrorMessage>{error}</ErrorMessage>
    ) : (
      <p className="text-sm text-muted">Loading board…</p>
    )
  }

  const moves = pending.base === data ? pending.moves : []
  const columns = moves.reduce(applyMove, data)

  async function handleDragEnd({ active, over }) {
    setDragged(null)
    const { lead } = active.data.current
    if (!over || over.id === lead.status) return

    setPending({ base: data, moves: [...moves, { lead, status: over.id }] })
    const saved = await onMove(lead, { status: over.id })
    if (!saved) setPending({ base: null, moves: [] })
  }

  return (
    <>
      <ErrorMessage>{error}</ErrorMessage>
      <DndContext
        sensors={sensors}
        onDragStart={({ active }) => setDragged(active.data.current.lead)}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setDragged(null)}
      >
        <div className="-mx-4 grid auto-cols-[minmax(12.5rem,1fr)] grid-flow-col gap-3 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6">
          {columns.map((column) => (
            <BoardColumn
              key={column.status}
              column={column}
              onOpen={onOpen}
              onShowAll={onShowAll}
            />
          ))}
        </div>
        {createPortal(
          <DragOverlay>{dragged && <LeadCard lead={dragged} />}</DragOverlay>,
          document.body,
        )}
      </DndContext>
    </>
  )
}

export default LeadBoard
