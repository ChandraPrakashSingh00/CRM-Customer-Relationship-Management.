import { Router } from 'express'
import { getReminderSettings, sendRemindersNow } from '../controllers/reminders.js'

const router = Router()

router.get('/', getReminderSettings)
router.post('/send', sendRemindersNow)

export default router
