import { Router } from 'express'
import { formatDayKey } from '../dates.js'
import { checkImport, MAX_IMPORT_ROWS } from '../import-leads.js'
import { buildLeadFilter } from '../lead-filter.js'
import { Activity } from '../models/activity.js'
import { Lead, LEAD_STATUSES } from '../models/lead.js'

const PAGE_SIZE = 20
const BOARD_COLUMN_SIZE = 50
const NEWEST_FIRST = { createdAt: -1, _id: -1 }
const DETAIL_FIELDS = ['name', 'phone', 'email', 'source']
const EDITABLE_FIELDS = [
  ...DETAIL_FIELDS,
  'status',
  'lostReason',
  'assignedTo',
  'followUpOn',
  'dealValue',
]

const rupeeFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const router = Router()

function pickEditable(body = {}) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => field in body).map((field) => [field, body[field]]),
  )
}

// One history line per change. `lead` is already saved, with its employee populated.
function describeChanges(lead, changedFields, previousStatus) {
  const lines = []
  if (DETAIL_FIELDS.some((field) => changedFields.has(field))) lines.push('Lead details edited')
  if (changedFields.has('status')) {
    const reason = lead.lostReason ? ` (${lead.lostReason})` : ''
    lines.push(`Status changed from ${previousStatus} to ${lead.status}${reason}`)
  } else if (changedFields.has('lostReason')) {
    lines.push(lead.lostReason ? `Lost reason set to ${lead.lostReason}` : 'Lost reason removed')
  }
  if (changedFields.has('assignedTo')) {
    lines.push(lead.assignedTo ? `Assigned to ${lead.assignedTo.name}` : 'Unassigned')
  }
  if (changedFields.has('followUpOn')) {
    lines.push(
      lead.followUpOn
        ? `Follow-up planned for ${formatDayKey(lead.followUpOn)}`
        : 'Follow-up removed',
    )
  }
  if (changedFields.has('dealValue')) {
    lines.push(
      lead.dealValue === null
        ? 'Deal value removed'
        : `Deal value set to ${rupeeFormat.format(lead.dealValue)}`,
    )
  }
  return lines
}

router.get('/', async (req, res) => {
  const filter = buildLeadFilter(req.query)
  const [total, ...countsByStatus] = await Promise.all([
    Lead.countDocuments(filter),
    // `status` comes last, so it replaces the one in the filter.
    ...LEAD_STATUSES.map((status) => Lead.countDocuments({ ...filter, status })),
  ])
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const requestedPage = Number.parseInt(req.query.page, 10) || 1
  const page = Math.min(Math.max(1, requestedPage), pages)

  const leads = await Lead.find(filter)
    .sort(NEWEST_FIRST)
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .populate('assignedTo', 'name')

  // Counts for the status tabs: every other filter applies, the status one does not.
  const statusCounts = Object.fromEntries(
    LEAD_STATUSES.map((status, index) => [status, countsByStatus[index]]),
  )

  res.json({ leads, total, page, pages, statusCounts })
})

// One column per status, each with its count, total value and newest leads.
router.get('/board', async (req, res) => {
  const filter = buildLeadFilter({ ...req.query, status: '' })
  const [totals, ...leadsByStatus] = await Promise.all([
    Lead.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 }, value: { $sum: '$dealValue' } } },
    ]),
    ...LEAD_STATUSES.map((status) =>
      Lead.find({ ...filter, status })
        .sort(NEWEST_FIRST)
        .limit(BOARD_COLUMN_SIZE)
        .populate('assignedTo', 'name'),
    ),
  ])
  const totalsByStatus = new Map(totals.map((total) => [total._id, total]))

  res.json(
    LEAD_STATUSES.map((status, index) => ({
      status,
      count: totalsByStatus.get(status)?.count ?? 0,
      value: totalsByStatus.get(status)?.value ?? 0,
      leads: leadsByStatus[index],
    })),
  )
})

// Every lead that matches the filters, for the spreadsheet.
router.get('/export', async (req, res) => {
  const filter = buildLeadFilter(req.query)
  res.json(await Lead.find(filter).sort(NEWEST_FIRST).populate('assignedTo', 'name').lean())
})

// With `dryRun` the rows are only checked, so people can see the result first.
router.post('/import', async (req, res) => {
  const { rows, dryRun } = req.body ?? {}
  if (!Array.isArray(rows) || rows.length === 0 || rows.some((row) => !row || typeof row !== 'object')) {
    return res.status(400).json({ message: 'The file has no leads in it' })
  }
  if (rows.length > MAX_IMPORT_ROWS) {
    return res
      .status(400)
      .json({ message: `Import up to ${MAX_IMPORT_ROWS.toLocaleString('en-IN')} leads at a time` })
  }

  const { leads, skipped } = await checkImport(rows)
  if (!dryRun && leads.length > 0) await Lead.insertMany(leads)
  res.json({ accepted: leads.length, skipped })
})

router.post('/', async (req, res) => {
  const lead = await Lead.create(pickEditable(req.body))
  await lead.populate('assignedTo', 'name')
  res.status(201).json(lead)
})

router.patch('/:id', async (req, res) => {
  const lead = await Lead.findById(req.params.id)
  if (!lead) return res.status(404).json({ message: 'Lead not found' })

  const previousStatus = lead.status
  lead.set(pickEditable(req.body))
  // Validating may change more fields, such as the follow-up of a lost lead.
  await lead.validate()
  const changedFields = new Set(EDITABLE_FIELDS.filter((field) => lead.isModified(field)))
  await lead.save()
  await lead.populate('assignedTo', 'name')

  await Activity.insertMany(
    describeChanges(lead, changedFields, previousStatus).map((text) => ({
      lead: lead._id,
      type: 'change',
      text,
    })),
  )
  res.json(lead)
})

router.delete('/:id', async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id)
  if (!lead) return res.status(404).json({ message: 'Lead not found' })
  await Activity.deleteMany({ lead: lead._id })
  res.status(204).end()
})

router.post('/:id/follow-up-done', async (req, res) => {
  const lead = await Lead.findById(req.params.id).populate('assignedTo', 'name')
  if (!lead) return res.status(404).json({ message: 'Lead not found' })
  if (!lead.followUpOn) {
    return res.status(409).json({ message: 'This lead has no follow-up planned' })
  }

  lead.followUpOn = null
  await lead.save()
  await Activity.create({ lead: lead._id, type: 'change', text: 'Follow-up done' })
  res.json(lead)
})

router.get('/:id/activities', async (req, res) => {
  res.json(await Activity.find({ lead: req.params.id }).sort({ createdAt: -1, _id: -1 }))
})

router.post('/:id/notes', async (req, res) => {
  const lead = await Lead.exists({ _id: req.params.id })
  if (!lead) return res.status(404).json({ message: 'Lead not found' })

  const note = await Activity.create({ lead: lead._id, type: 'note', text: req.body?.text })
  res.status(201).json(note)
})

export default router
