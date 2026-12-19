import { Lead, normalizePhone } from '../models/lead.js'

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Turns the query string of the leads page into a MongoDB filter.
// The values are cast here, so the filter also works in aggregate().
export function buildLeadFilter({ search, status, source, assignedTo }) {
  const filter = {}
  if (status) filter.status = String(status)
  if (source) filter.source = String(source)
  if (assignedTo) filter.assignedTo = assignedTo === 'unassigned' ? null : String(assignedTo)

  const term = search ? String(search).trim() : ''
  if (term) {
    const pattern = new RegExp(escapeRegex(term), 'i')
    filter.$or = [{ name: pattern }, { email: pattern }]
    const phone = normalizePhone(term)
    if (/^\+?\d+$/.test(phone)) filter.$or.push({ phone: new RegExp(escapeRegex(phone)) })
  }
  return Lead.find().cast(Lead, filter)
}
