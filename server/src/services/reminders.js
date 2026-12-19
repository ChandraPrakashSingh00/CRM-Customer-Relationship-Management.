import { isMailConfigured, sendMail } from '../config/mailer.js'
import { Lead } from '../models/lead.js'
import { Reminder } from '../models/reminder.js'
import { dayKey, formatDayKey } from '../utils/dates.js'

const CHECK_EVERY = 10 * 60 * 1000
const MAX_ATTEMPTS = 3

const { REMINDER_TIME, CLIENT_URL = 'http://localhost:5173' } = process.env

// "HH:MM" in the server's time zone, after which the daily email goes out
export const reminderTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(REMINDER_TIME) ? REMINDER_TIME : '09:00'

const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)

function composeReminder(employee, leads, today) {
  const count = `${leads.length} ${leads.length === 1 ? 'follow-up' : 'follow-ups'}`
  const rows = leads.map((lead) => ({
    name: lead.name,
    phone: lead.phone,
    due: lead.followUpOn < today ? `Overdue since ${formatDayKey(lead.followUpOn)}` : 'Today',
  }))
  const link = `${CLIENT_URL}/follow-ups`
  const cell = 'style="padding:8px 16px 8px 0;border-bottom:1px solid #dce2df"'

  return {
    to: { name: employee.name, address: employee.email },
    subject: `${count} due today`,
    text: [
      `Hello ${employee.name},`,
      `You have ${count} due:`,
      rows.map(({ name, phone, due }) => `- ${name}, ${phone} (${due})`).join('\n'),
      `See them in the CRM: ${link}`,
    ].join('\n\n'),
    html: `<div style="font-family:system-ui,'Segoe UI',sans-serif;color:#15141f">
<p>Hello ${escapeHtml(employee.name)},</p>
<p>You have <strong>${count}</strong> due:</p>
<table style="border-collapse:collapse">${rows
      .map(
        ({ name, phone, due }) =>
          `<tr><td ${cell}><strong>${escapeHtml(name)}</strong></td><td ${cell}>${escapeHtml(phone)}</td><td ${cell}>${due}</td></tr>`,
      )
      .join('')}</table>
<p><a href="${escapeHtml(link)}" style="color:#bd4500">See them in the CRM</a></p>
</div>`,
  }
}

// Emails every employee their overdue and due leads. The daily run skips people who
// already got today's email; `force` sends it again.
export async function sendReminders({ force = false } = {}) {
  const today = dayKey()
  const leads = await Lead.find({
    followUpOn: { $ne: null, $lte: today },
    assignedTo: { $ne: null },
  })
    .sort({ followUpOn: 1, name: 1 })
    .populate('assignedTo', 'name email')

  const leadsByEmployee = Map.groupBy(
    leads.filter((lead) => lead.assignedTo),
    (lead) => String(lead.assignedTo._id),
  )

  const result = { sent: 0, failed: 0 }
  for (const employeeLeads of leadsByEmployee.values()) {
    const employee = employeeLeads[0].assignedTo
    const reminder = await Reminder.findOneAndUpdate(
      { employee: employee._id, day: today },
      { $setOnInsert: { attempts: 0 } },
      { upsert: true, returnDocument: 'after' },
    )
    if (!force && (reminder.sentAt || reminder.attempts >= MAX_ATTEMPTS)) continue

    try {
      await sendMail(composeReminder(employee, employeeLeads, today))
      reminder.sentAt = new Date()
      result.sent += 1
    } catch (error) {
      console.error('Could not send a reminder email:', error.message)
      result.failed += 1
    }
    reminder.attempts += 1
    await reminder.save()
  }
  return result
}

export function startReminders() {
  if (!isMailConfigured) {
    console.log('Reminder emails are off: SMTP_HOST is not set in .env')
    return
  }

  async function check() {
    const now = new Date()
    const time = [now.getHours(), now.getMinutes()]
      .map((part) => String(part).padStart(2, '0'))
      .join(':')
    if (time < reminderTime) return
    try {
      await sendReminders()
    } catch (error) {
      console.error('Reminder check failed:', error)
    }
  }

  console.log(`Reminder emails go out daily after ${reminderTime}`)
  check()
  setInterval(check, CHECK_EVERY)
}
