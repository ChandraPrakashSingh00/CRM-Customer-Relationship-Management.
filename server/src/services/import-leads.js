import { Employee } from '../models/employee.js'
import { Lead } from '../models/lead.js'

export const MAX_IMPORT_ROWS = 2000

// The same number may be written as 98…, 098… or +91 98…, so only its last 10 digits count.
const phoneKey = (phone) => phone.replace(/\D/g, '').slice(-10)

// Checks rows read from a spreadsheet. Returns the leads that can be saved, and the
// rows that cannot, each with its row number in the sheet and the reason.
export async function checkImport(rows) {
  const employees = await Employee.find().lean()
  const employeeIds = new Map(
    employees.flatMap(({ _id, name, email }) => [
      [name.toLowerCase(), _id],
      [email.toLowerCase(), _id],
    ]),
  )

  const checked = await Promise.all(
    rows.map(async ({ row, name, phone, email, source, status, lostReason, assignedTo, followUpOn, dealValue }) => {
      const owner = String(assignedTo ?? '').trim()
      const ownerId = employeeIds.get(owner.toLowerCase())
      const lead = new Lead({
        name,
        phone,
        email,
        source: source || 'Other',
        status: status || 'New',
        lostReason,
        assignedTo: ownerId ?? null,
        followUpOn,
        dealValue,
      })

      const reasons = []
      if (owner && owner.toLowerCase() !== 'unassigned' && !ownerId) {
        reasons.push(`No employee called "${owner}"`)
      }
      try {
        await lead.validate()
      } catch (error) {
        for (const [path, detail] of Object.entries(error.errors)) {
          reasons.push(detail.name === 'CastError' ? 'The deal value is not a number' : detail.message)
        }
      }
      return { row, name: lead.name, lead, reasons }
    }),
  )

  const knownPhones = new Set((await Lead.distinct('phone')).map(phoneKey))

  const leads = []
  const skipped = []
  for (const { row, name, lead, reasons } of checked) {
    if (reasons.length === 0 && knownPhones.has(phoneKey(lead.phone))) {
      reasons.push(`A lead with the number ${lead.phone} already exists`)
    }
    if (reasons.length > 0) {
      skipped.push({ row, name: name ?? '', reason: reasons.join('. ') })
    } else {
      leads.push(lead)
      // Catches the same number further down in the file.
      knownPhones.add(phoneKey(lead.phone))
    }
  }
  return { leads, skipped }
}
