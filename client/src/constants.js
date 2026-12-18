// Keep these lists in sync with server/src/models/lead.js
export const LEAD_STATUSES = ['New', 'Follow-up', 'Interested', 'Converted', 'Lost']
export const LOST_REASONS = [
  'Price too high',
  'Chose a competitor',
  'No longer interested',
  'No reply',
  'Other',
]
export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Social media',
  'Phone call',
  'Advertisement',
  'Walk-in',
  'Other',
]

// Added to phone numbers saved without a country code, for WhatsApp links
export const DEFAULT_COUNTRY_CODE = '91'

// Solid, for dots and bars
export const STATUS_COLOR = {
  New: 'bg-status-new',
  'Follow-up': 'bg-status-follow-up',
  Interested: 'bg-status-interested',
  Converted: 'bg-status-converted',
  Lost: 'bg-status-lost',
}

// The same colours as text colours, for charts
export const STATUS_TEXT_COLOR = {
  New: 'text-status-new',
  'Follow-up': 'text-status-follow-up',
  Interested: 'text-status-interested',
  Converted: 'text-status-converted',
  Lost: 'text-status-lost',
}

// Pale, for the pill behind a status name
export const STATUS_TINT = {
  New: 'bg-status-new/10',
  'Follow-up': 'bg-status-follow-up/15',
  Interested: 'bg-status-interested/10',
  Converted: 'bg-status-converted/10',
  Lost: 'bg-status-lost/15',
}
