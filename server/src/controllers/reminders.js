import { isMailConfigured } from '../config/mailer.js'
import { reminderTime, sendReminders } from '../services/reminders.js'

export function getReminderSettings(req, res) {
  res.json({ enabled: isMailConfigured, time: reminderTime })
}

export async function sendRemindersNow(req, res) {
  if (!isMailConfigured) {
    return res.status(409).json({ message: 'Email is not set up in server/.env yet' })
  }
  res.json(await sendReminders({ force: true }))
}
