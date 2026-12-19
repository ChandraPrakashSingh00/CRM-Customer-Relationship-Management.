import mongoose from 'mongoose'
import { EMAIL_PATTERN } from '../utils/validators.js'

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, 'Name is required'],
      maxlength: [100, 'Name is too long'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      required: [true, 'Email is required'],
      match: [EMAIL_PATTERN, 'Enter a valid email address'],
    },
  },
  { timestamps: true },
)

export const Employee = mongoose.model('Employee', employeeSchema)
