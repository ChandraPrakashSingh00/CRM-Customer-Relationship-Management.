import { LEAD_SOURCES, LEAD_STATUSES, LOST_REASONS } from '../constants.js'
import { dayFromToday } from './format.js'

// The export uses these columns, so an exported file can be imported again.
// `names` are other headings that people's own files may use.
const COLUMNS = [
  { field: 'name', header: 'Name', names: ['lead name', 'full name', 'customer name'], width: 28 },
  {
    field: 'phone',
    header: 'Phone',
    names: ['phone number', 'mobile', 'mobile number', 'contact number'],
    width: 18,
  },
  { field: 'email', header: 'Email', names: ['email address', 'e-mail'], width: 32 },
  { field: 'source', header: 'Source', names: ['lead source'], width: 16 },
  { field: 'status', header: 'Status', names: ['lead status'], width: 14 },
  { field: 'lostReason', header: 'Lost reason', names: ['reason'], width: 22 },
  { field: 'assignedTo', header: 'Assigned to', names: ['employee', 'owner'], width: 22 },
  {
    field: 'followUpOn',
    header: 'Follow-up date',
    names: ['follow-up', 'follow up', 'follow up date'],
    width: 16,
  },
  { field: 'dealValue', header: 'Deal value', names: ['value', 'amount'], width: 14 },
]
const REQUIRED_FIELDS = ['name', 'phone', 'email']

const DATE_CELL = { type: Date, format: 'dd mmm yyyy' }

// Excel dates have no time zone; the library reads and writes them as UTC.
const toDateCell = (day) => (day ? { ...DATE_CELL, value: new Date(`${day}T00:00:00Z`) } : null)

function toCell(field, lead) {
  const value = lead[field]
  if (field === 'assignedTo') return value?.name ?? null
  if (field === 'followUpOn') return toDateCell(value)
  if (field === 'dealValue') return typeof value === 'number' ? { value, format: '#,##0' } : null
  // Text even for phone numbers, so Excel keeps the plus sign and leading zeros
  return value ? { type: String, value } : null
}

async function download(rows, fileName) {
  // Loaded on demand: most visits never touch a spreadsheet.
  const { default: writeExcelFile } = await import('write-excel-file/browser')
  const header = COLUMNS.map((column) => ({ value: column.header, fontWeight: 'bold' }))
  await writeExcelFile([header, ...rows], {
    sheet: 'Leads',
    columns: COLUMNS.map(({ width }) => ({ width })),
    stickyRowsCount: 1,
  }).toFile(fileName)
}

export function downloadLeads(leads) {
  const rows = leads.map((lead) => COLUMNS.map(({ field }) => toCell(field, lead)))
  return download(rows, `leads-${dayFromToday()}.xlsx`)
}

export function downloadTemplate() {
  return download([], 'leads-template.xlsx')
}

// "25/12/2026" and "25-12-2026" typed as text become "2026-12-25".
function parseDay(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value)
  return match ? `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}` : value
}

// "₹1,25,000" typed as text becomes "125000".
const parseAmount = (value) =>
  typeof value === 'string' ? value.replace(/[₹,\s]|^rs\.?/gi, '') : value

const matchOption = (options, value) =>
  options.find((option) => option.toLowerCase() === value.toLowerCase()) ?? value

function parseCell(field, cell) {
  if (cell === null || cell === undefined) return ''
  const value = typeof cell === 'string' ? cell.trim() : cell
  if (field === 'followUpOn') return parseDay(value)
  if (field === 'dealValue') return parseAmount(value)
  if (field === 'source') return matchOption(LEAD_SOURCES, String(value))
  if (field === 'status') return matchOption(LEAD_STATUSES, String(value))
  if (field === 'lostReason') return matchOption(LOST_REASONS, String(value))
  return String(value)
}

// Reads the first sheet. Each lead keeps its row number, for messages about it.
export async function readLeads(file) {
  const { readSheet } = await import('read-excel-file/browser')
  let sheet
  try {
    sheet = await readSheet(file)
  } catch {
    throw new Error('This file could not be read. Save it as an Excel workbook (.xlsx) and try again.')
  }

  const headings = (sheet[0] ?? []).map((cell) => String(cell ?? '').trim().toLowerCase())
  const columns = COLUMNS.map(({ field, header, names }) => ({
    field,
    header,
    index: headings.findIndex((text) => text === header.toLowerCase() || names.includes(text)),
  }))

  const missing = columns.filter(({ field, index }) => REQUIRED_FIELDS.includes(field) && index < 0)
  if (missing.length > 0) {
    const list = missing.map(({ header }) => header).join(', ')
    throw new Error(`The first row needs these column headings: ${list}.`)
  }

  const found = columns.filter(({ index }) => index >= 0)
  const leads = sheet
    .map((cells, rowIndex) => ({ cells, row: rowIndex + 1 }))
    .slice(1)
    .filter(({ cells }) => cells.some((cell) => cell !== null && cell !== ''))
    .map(({ cells, row }) => ({
      row,
      ...Object.fromEntries(found.map(({ field, index }) => [field, parseCell(field, cells[index])])),
    }))
  if (leads.length === 0) throw new Error('The file has no leads below its headings.')
  return leads
}
