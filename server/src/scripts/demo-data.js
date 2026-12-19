// Fills an empty CRM with made-up employees and leads, to show it to others: npm run demo-data
import { connectDB } from '../config/db.js'
import { Activity } from '../models/activity.js'
import { Employee } from '../models/employee.js'
import { Lead, LEAD_SOURCES, LOST_REASONS } from '../models/lead.js'
import { dayKey } from '../utils/dates.js'

const EMPLOYEES = ['Neha Verma', 'Rahul Iyer', 'Fatima Sheikh', 'Arjun Nair']
const FIRST_NAMES = ['Asha', 'Dev', 'Imran', 'Sunita', 'Joseph', 'Pooja', 'Tenzin', 'Kavya', 'Harpreet', 'Lakshmi']
const LAST_NAMES = ['Menon', 'Patel', 'Qureshi', 'Rao', 'Mathew', 'Shah', 'Dorje']
const NOTES = ['Asked for a price list', 'Wants a call after 5 pm', 'Sent the brochure', 'Comparing two offers']
const LEADS = 60
const DAYS = 170

// The same "random" numbers each time, so the demo always looks the same.
let seed = 11
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const pick = (list) => list[Math.floor(random() * list.length)]

function daysAgo(days) {
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, 10, 30)
  return date < now ? date : now
}

function createLead(index, employees) {
  const name = `${FIRST_NAMES[index % FIRST_NAMES.length]} ${LAST_NAMES[index % LAST_NAMES.length]}`
  // Newer leads come in more often than older ones.
  const age = Math.floor((index / LEADS) ** 1.6 * DAYS)
  const closedAge = Math.max(0, age - 3 - Math.floor(random() * 20))
  const status =
    age < 4
      ? pick(['New', 'New', 'Follow-up'])
      : pick(['New', 'Follow-up', 'Interested', 'Interested', 'Converted', 'Converted', 'Lost'])
  const isOpen = status !== 'Converted' && status !== 'Lost'

  return {
    name,
    // No real phone number starts with 0 after +91, so nobody gets a call by mistake.
    phone: `+910000000${String(index).padStart(3, '0')}`,
    email: `${name.toLowerCase().replace(' ', '.')}${index}@example.com`,
    source: pick(LEAD_SOURCES),
    status,
    assignedTo: random() < 0.1 ? null : pick(employees)._id,
    dealValue: Math.round(5 + random() * 145) * 1000,
    followUpOn: isOpen && random() < 0.5 ? dayKey(daysAgo(2 - Math.floor(random() * 14))) : null,
    lostReason: status === 'Lost' ? pick(LOST_REASONS) : null,
    convertedAt: status === 'Converted' ? daysAgo(closedAge) : null,
    lostAt: status === 'Lost' ? daysAgo(closedAge) : null,
    createdAt: daysAgo(age),
    updatedAt: daysAgo(isOpen ? age : closedAge),
  }
}

try {
  await connectDB()
  // Never mixes made-up people into a CRM that is in use.
  if ((await Lead.exists({})) || (await Employee.exists({}))) {
    console.error('Nothing added: this database already has leads or employees.')
    process.exitCode = 1
  } else {
    const employees = await Employee.insertMany(
      EMPLOYEES.map((name) => ({
        name,
        email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
      })),
    )
    const leads = await Lead.insertMany(
      Array.from({ length: LEADS }, (_, index) => createLead(index, employees)),
      { timestamps: false },
    )
    await Activity.insertMany(
      leads
        .filter((_, index) => index % 4 === 0)
        .map(({ _id, createdAt }) => ({ lead: _id, type: 'note', text: pick(NOTES), createdAt })),
      { timestamps: false },
    )
    console.log(`Added ${employees.length} employees and ${leads.length} leads for the demo.`)
  }
} catch (error) {
  console.error('Could not add the demo data:', error.message)
  process.exitCode = 1
}

// Everything is saved by now; this closes the connection.
process.exit()
