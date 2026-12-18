import { Router } from 'express'
import { dayKey, isDayKey, timezone } from '../dates.js'
import { Employee } from '../models/employee.js'
import { Lead } from '../models/lead.js'

const DAY = 86_400_000
const MAX_DAILY_DAYS = 45
const MAX_DAYS = 3 * 366

const router = Router()

// Every day or month from `from` to `to`, so the charts also show empty periods.
function listPeriods(from, to, unit) {
  const [year, month, day] = from.split('-').map(Number)
  const periods = []
  for (let index = 0; ; index += 1) {
    const date =
      unit === 'day' ? new Date(year, month - 1, day + index) : new Date(year, month - 1 + index, 1)
    const period = unit === 'day' ? dayKey(date) : dayKey(date).slice(0, 7)
    if (period > to.slice(0, period.length)) return periods
    periods.push(period)
  }
}

// Adds up the figures of all groups that share a key.
function sumBy(groups, keyOf) {
  const totals = new Map()
  for (const group of groups) {
    const key = String(keyOf(group._id))
    const total = totals.get(key) ?? { added: 0, addedConverted: 0, won: 0, value: 0 }
    for (const figure of Object.keys(total)) total[figure] += group[figure] ?? 0
    totals.set(key, total)
  }
  return totals
}

const byResult = (a, b) => b.value - a.value || b.won - a.won || b.added - a.added

// "Added" counts leads created in the period; "won" counts leads converted in it.
router.get('/', async (req, res) => {
  const from = String(req.query.from ?? '')
  const to = String(req.query.to ?? '')
  if (!isDayKey(from) || !isDayKey(to) || from > to) {
    return res.status(400).json({ message: 'Choose a start date and a later end date' })
  }
  const start = new Date(`${from}T00:00`)
  const end = new Date(`${to}T00:00`)
  const days = Math.round((end - start) / DAY) + 1
  if (days > MAX_DAYS) {
    return res.status(400).json({ message: 'Choose a period of up to 3 years' })
  }
  end.setDate(end.getDate() + 1)

  const unit = days <= MAX_DAILY_DAYS ? 'day' : 'month'
  const inPeriod = { $gte: start, $lt: end }
  const format = unit === 'day' ? '%Y-%m-%d' : '%Y-%m'
  const groupBy = (date) => ({
    source: '$source',
    owner: '$assignedTo',
    period: { $dateToString: { format, date, timezone } },
  })

  const [added, won, lost, employees] = await Promise.all([
    Lead.aggregate([
      { $match: { createdAt: inPeriod } },
      {
        $group: {
          _id: groupBy('$createdAt'),
          added: { $sum: 1 },
          addedConverted: { $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] } },
        },
      },
    ]),
    Lead.aggregate([
      { $match: { convertedAt: inPeriod } },
      {
        $group: {
          _id: groupBy('$convertedAt'),
          won: { $sum: 1 },
          value: { $sum: '$dealValue' },
        },
      },
    ]),
    Lead.aggregate([
      { $match: { lostAt: inPeriod } },
      { $group: { _id: '$lostReason', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Employee.find().lean(),
  ])

  const groups = [...added, ...won]
  const names = new Map(employees.map(({ _id, name }) => [String(_id), name]))
  const totals = sumBy(groups, () => 'all').get('all')
  const periodTotals = sumBy(groups, ({ period }) => period)

  res.json({
    from,
    to,
    unit,
    totals: totals ?? { added: 0, addedConverted: 0, won: 0, value: 0 },
    periods: listPeriods(from, to, unit).map((period) => ({
      period,
      added: periodTotals.get(period)?.added ?? 0,
      won: periodTotals.get(period)?.won ?? 0,
      value: periodTotals.get(period)?.value ?? 0,
    })),
    bySource: [...sumBy(groups, ({ source }) => source)]
      .map(([name, figures]) => ({ name, ...figures }))
      .sort(byResult),
    byEmployee: [...sumBy(groups, ({ owner }) => owner)]
      .map(([id, figures]) => ({ name: names.get(id) ?? 'Unassigned', ...figures }))
      .sort(byResult),
    // Why leads were lost in the period; a null reason means nobody gave one.
    lost: lost.map(({ _id, count }) => ({ reason: _id, count })),
  })
})

export default router
