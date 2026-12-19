import { app } from './app.js'
import { connectDB } from './config/db.js'
import { startReminders } from './services/reminders.js'

const PORT = process.env.PORT || 5001
// The API has no login yet, so by default only this computer can reach it.
const HOST = process.env.HOST || '127.0.0.1'

try {
  await connectDB()
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message)
  process.exit(1)
}

app.listen(PORT, HOST, (error) => {
  if (error) throw error
  console.log(`Server running on http://${HOST}:${PORT}`)
  startReminders()
})
