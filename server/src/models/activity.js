import mongoose from 'mongoose'

// The history of a lead: notes people write, and changes recorded automatically.
const activitySchema = new mongoose.Schema(
  {
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    type: { type: String, enum: ['note', 'change'], required: true },
    text: {
      type: String,
      trim: true,
      required: [true, 'Write a note first'],
      maxlength: [2000, 'Keep notes under 2,000 characters'],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

activitySchema.index({ lead: 1, createdAt: -1 })

export const Activity = mongoose.model('Activity', activitySchema)
