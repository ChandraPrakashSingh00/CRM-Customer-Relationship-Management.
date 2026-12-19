import { countDueFollowUps, Lead } from '../models/lead.js'
import { dayKey } from '../utils/dates.js'

export async function listFollowUps(req, res) {
  const leads = await Lead.find({ followUpOn: { $ne: null } })
    .sort({ followUpOn: 1, name: 1 })
    .populate('assignedTo', 'name')

  const today = dayKey()
  res.json({
    overdue: leads.filter((lead) => lead.followUpOn < today),
    today: leads.filter((lead) => lead.followUpOn === today),
    upcoming: leads.filter((lead) => lead.followUpOn > today),
  })
}

export async function getFollowUpCount(req, res) {
  res.json(await countDueFollowUps())
}
