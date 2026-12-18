import { Router } from 'express'
import { isMailConfigured } from '../mailer.js'
import { reminderTime, sendReminders } from '../reminders.js'

const router = Router()

router.get('/', (req, res) => {
  res.json({ enabled: isMailConfigured, time: reminderTime })
})

router.post('/send', async (req, res) => {
  if (!isMailConfigured) {
    return res.status(409).json({ message: 'Email is not set up in server/.env yet' })
  }
  res.json(await sendReminders({ force: true }))
})

export default router
