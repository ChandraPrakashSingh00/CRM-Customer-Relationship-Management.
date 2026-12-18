import mongoose from 'mongoose'

// One per employee and day, so nobody gets the same reminder twice.
const reminderSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  day: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, default: null },
})

reminderSchema.index({ employee: 1, day: 1 }, { unique: true })

export const Reminder = mongoose.model('Reminder', reminderSchema)
