import { Router } from 'express'
import { dayKey, timezone } from '../dates.js'
import { countDueFollowUps, Lead, LEAD_STATUSES } from '../models/lead.js'
import { getTeam } from '../team.js'

// Enough for the twelve months up to today, also in a leap year
const TREND_DAYS = 366
const SALES_MONTHS = 6
const CLOSED_STATUSES = ['Converted', 'Lost']
const RECENT_LEADS = 5

const router = Router()

// The last TREND_DAYS midnights, oldest first, ending with today.
function trendDays() {
  const now = new Date()
  return Array.from(
    { length: TREND_DAYS },
    (_, index) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() - (TREND_DAYS - 1 - index)),
  )
}

// The value of the deals won in each of the last SALES_MONTHS months, oldest first.
async function getSalesByMonth() {
  const now = new Date()
  const months = Array.from(
    { length: SALES_MONTHS },
    (_, index) => new Date(now.getFullYear(), now.getMonth() - (SALES_MONTHS - 1 - index), 1),
  )
  const groups = await Lead.aggregate([
    { $match: { convertedAt: { $gte: months[0] } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$convertedAt', timezone } },
        value: { $sum: '$dealValue' },
      },
    },
  ])

  const valueByMonth = new Map(groups.map((group) => [group._id, group.value]))
  return months
    .map((date) => dayKey(date).slice(0, 7))
    .map((month) => ({ month, value: valueByMonth.get(month) ?? 0 }))
}

// How many leads were converted on each day since the given date.
async function getConvertedByDay(since) {
  const groups = await Lead.aggregate([
    { $match: { convertedAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$convertedAt', timezone } },
        count: { $sum: 1 },
      },
    },
  ])
  return new Map(groups.map((group) => [group._id, group.count]))
}

router.get('/', async (req, res) => {
  const days = trendDays()
  const count = { $sum: 1 }

  const [
    statusGroups,
    sourceGroups,
    dayGroups,
    convertedByDay,
    unassignedLeads,
    salesByMonth,
    team,
    followUps,
    recentLeads,
  ] = await Promise.all([
    Lead.aggregate([{ $group: { _id: '$status', count, value: { $sum: '$dealValue' } } }]),
    Lead.aggregate([{ $group: { _id: '$source', count } }, { $sort: { count: -1, _id: 1 } }]),
    Lead.aggregate([
      { $match: { createdAt: { $gte: days[0] } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone } },
          count,
          unassigned: { $sum: { $cond: [{ $ifNull: ['$assignedTo', false] }, 0, 1] } },
        },
      },
    ]),
    getConvertedByDay(days[0]),
    Lead.countDocuments({ assignedTo: null }),
    getSalesByMonth(),
    getTeam(),
    countDueFollowUps(),
    Lead.find()
      .sort({ createdAt: -1, _id: -1 })
      .limit(RECENT_LEADS)
      .populate('assignedTo', 'name'),
  ])

  const countByStatus = new Map(statusGroups.map((group) => [group._id, group.count]))
  const sumValues = (isIncluded) =>
    statusGroups.filter(isIncluded).reduce((sum, group) => sum + group.value, 0)
  const groupByDay = new Map(dayGroups.map((group) => [group._id, group]))

  res.json({
    totalLeads: statusGroups.reduce((sum, group) => sum + group.count, 0),
    convertedLeads: countByStatus.get('Converted') ?? 0,
    unassignedLeads,
    sales: {
      won: sumValues(({ _id }) => _id === 'Converted'),
      open: sumValues(({ _id }) => !CLOSED_STATUSES.includes(_id)),
      wonThisMonth: salesByMonth.at(-1).value,
      byMonth: salesByMonth,
    },
    followUps,
    byStatus: LEAD_STATUSES.map((status) => ({ status, count: countByStatus.get(status) ?? 0 })),
    bySource: sourceGroups.map((group) => ({ source: group._id, count: group.count })),
    // Leads by the day they were added, and how many of those have no employee now
    byDay: days
      .map((date) => dayKey(date))
      .map((day) => ({
        day,
        count: groupByDay.get(day)?.count ?? 0,
        unassigned: groupByDay.get(day)?.unassigned ?? 0,
        converted: convertedByDay.get(day) ?? 0,
      })),
    team,
    recentLeads,
  })
})

export default router
