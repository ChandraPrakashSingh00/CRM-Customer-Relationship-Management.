import mongoose from 'mongoose'

// Express recognises an error handler by its four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof mongoose.Error.ValidationError) {
    const fields = {}
    for (const [path, detail] of Object.entries(error.errors)) {
      fields[path] = detail.name === 'CastError' ? 'Enter a valid value' : detail.message
    }
    return res.status(400).json({ message: 'Please fix the highlighted fields.', fields })
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Invalid ${error.path}` })
  }

  // MongoDB duplicate key
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0]
    const message = `This ${field} is already in use`
    return res.status(409).json({ message, fields: { [field]: message } })
  }

  // Errors raised by Express itself, such as malformed JSON
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'Invalid request' })
  }

  console.error(error)
  res.status(500).json({ message: 'Something went wrong on the server' })
}
