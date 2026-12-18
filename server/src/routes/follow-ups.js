import { Router } from 'express'
import { dayKey } from '../dates.js'
import { countDueFollowUps, Lead } from '../models/lead.js'

const router = Router()

router.get('/', async (req, res) => {
  const leads = await Lead.find({ followUpOn: { $ne: null } })
    .sort({ followUpOn: 1, name: 1 })
    .populate('assignedTo', 'name')

  const today = dayKey()
  res.json({
    overdue: leads.filter((lead) => lead.followUpOn < today),
    today: leads.filter((lead) => lead.followUpOn === today),
    upcoming: leads.filter((lead) => lead.followUpOn > today),
  })
})

router.get('/count', async (req, res) => {
  res.json(await countDueFollowUps())
})

export default router
