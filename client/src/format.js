export const numberFormat = new Intl.NumberFormat('en-IN')
export const percentFormat = new Intl.NumberFormat('en-IN', {
  style: 'percent',
  maximumFractionDigits: 0,
})
export const rupeeFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

// Short amounts for chart axes: ₹50K, ₹2.5L (lakh), ₹1.2Cr (crore)
export function formatShortRupees(value) {
  const [size, unit] = [
    [10_000_000, 'Cr'],
    [100_000, 'L'],
    [1_000, 'K'],
  ].find(([limit]) => value >= limit) ?? [1, '']
  return `₹${numberFormat.format(value / size)}${unit}`
}

export const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })
const shortDayFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
export const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const relativeFormat = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export function countLeads(count) {
  return `${numberFormat.format(count)} ${count === 1 ? 'lead' : 'leads'}`
}

function daysFromToday(date) {
  const startOfDay = (day) => new Date(day.getFullYear(), day.getMonth(), day.getDate())
  return Math.round((startOfDay(date) - startOfDay(new Date())) / 86_400_000)
}

// For something that happened: "today", "yesterday" or "3 days ago", then the full date.
export function formatPastDay(value) {
  const date = new Date(value)
  const days = daysFromToday(date)
  return days > -7 ? relativeFormat.format(days, 'day') : dateFormat.format(date)
}

// Calendar days are "YYYY-MM-DD" strings, so they can be compared as text.
export function toDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function dayFromToday(offset = 0) {
  const now = new Date()
  return toDayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset))
}

// "18 Dec" from "2026-12-18"; the time part makes the text parse as a local date.
export function formatShortDay(day) {
  return shortDayFormat.format(new Date(`${day}T00:00`))
}

// "Dec" and "Dec 2026" from "2026-12"
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short' })
const monthYearFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' })
export function formatMonth(month, { withYear = true } = {}) {
  return (withYear ? monthYearFormat : monthFormat).format(new Date(`${month}-01T00:00`))
}

// "Today", "Tomorrow", "Yesterday" or the full date
export function formatFollowUpDay(day) {
  const date = new Date(`${day}T00:00`)
  const days = daysFromToday(date)
  if (Math.abs(days) > 1) return dateFormat.format(date)
  const text = relativeFormat.format(days, 'day')
  return text[0].toUpperCase() + text.slice(1)
}
