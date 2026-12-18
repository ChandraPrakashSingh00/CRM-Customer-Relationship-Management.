// Calendar days are "YYYY-MM-DD" strings in the server's own time zone.

export const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function dayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function isDayKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  // Rejects days that do not exist, such as 31 February.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

const dayFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })

export function formatDayKey(value) {
  return dayFormat.format(new Date(`${value}T00:00`))
}
