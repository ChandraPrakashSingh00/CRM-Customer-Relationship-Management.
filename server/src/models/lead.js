import mongoose from 'mongoose'
import { dayKey, isDayKey } from '../utils/dates.js'
import { EMAIL_PATTERN } from '../utils/validators.js'
import { Employee } from './employee.js'

// Keep these lists in sync with client/src/constants.js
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

// Phones are stored without separators so "98765 43210" and "9876543210" match in search.
export function normalizePhone(value) {
  return typeof value === 'string' ? value.replace(/[\s()-]/g, '') : value
}

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, 'Name is required'],
      maxlength: [100, 'Name is too long'],
    },
    phone: {
      type: String,
      set: normalizePhone,
      required: [true, 'Phone number is required'],
      match: [/^\+?\d{7,15}$/, 'Enter a valid phone number (7 to 15 digits)'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, 'Email is required'],
      match: [EMAIL_PATTERN, 'Enter a valid email address'],
    },
    source: {
      type: String,
      required: [true, 'Source is required'],
      enum: { values: LEAD_SOURCES, message: 'Choose a source from the list' },
    },
    status: {
      type: String,
      default: 'New',
      required: [true, 'Status is required'],
      enum: { values: LEAD_STATUSES, message: 'Choose a status from the list' },
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
      set: (value) => value || null,
      validate: {
        validator: async (id) => id === null || Boolean(await Employee.exists({ _id: id })),
        message: 'This employee no longer exists',
      },
    },
    // The day to contact this lead next, as "YYYY-MM-DD"
    followUpOn: {
      type: String,
      default: null,
      set: (value) => value || null,
      validate: {
        validator: (value) => value === null || isDayKey(value),
        message: 'Enter a valid date',
      },
    },
    // In rupees; null while nobody knows it yet
    dealValue: {
      type: Number,
      default: null,
      set: (value) => (value === '' ? null : value),
      min: [0, 'The value cannot be negative'],
      max: [1e11, 'The value is too large'],
    },
    // Only for lost leads; null when nobody gave a reason
    lostReason: {
      type: String,
      default: null,
      set: (value) => value || null,
      validate: {
        validator: (value) => value === null || LOST_REASONS.includes(value),
        message: 'Choose a reason from the list',
      },
    },
    // When the status became Converted or Lost; set below, never by the client
    convertedAt: { type: Date, default: null },
    lostAt: { type: Date, default: null },
  },
  { timestamps: true },
)

leadSchema.pre('validate', function applyStatus() {
  if (this.status !== 'Converted') this.convertedAt = null
  else if (!this.convertedAt) this.convertedAt = new Date()

  if (this.status !== 'Lost') {
    this.lostAt = null
    this.lostReason = null
  } else if (!this.lostAt) {
    this.lostAt = new Date()
    // A lost lead needs no follow-up, unless a new date was chosen along with the status.
    if (!this.isNew && !this.isModified('followUpOn')) this.followUpOn = null
  }
})

leadSchema.index({ createdAt: -1 })
leadSchema.index({ convertedAt: 1 })
leadSchema.index({ lostAt: 1 })
leadSchema.index({ assignedTo: 1 })
leadSchema.index({ followUpOn: 1 })

export const Lead = mongoose.model('Lead', leadSchema)

export async function countDueFollowUps() {
  const today = dayKey()
  const [overdue, dueToday] = await Promise.all([
    Lead.countDocuments({ followUpOn: { $ne: null, $lt: today } }),
    Lead.countDocuments({ followUpOn: today }),
  ])
  return { overdue, today: dueToday }
}
