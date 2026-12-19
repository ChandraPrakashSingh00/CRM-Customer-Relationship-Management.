import { app } from './app.js'
import { connectDB } from './config/db.js'
import { startReminders } from './services/reminders.js'

const PORT = process.env.PORT || 5001
// The API has no login yet, so by default only this computer can reach it.
const HOST = process.env.HOST || '127.0.0.1'

// Set in nodemon.json. On Windows, closing nodemon leaves the server running, and it keeps
// the port busy for the next start. Its input closes with nodemon, so it can stop by itself.
if (process.env.STOP_WITH_NODEMON) {
  process.stdin.on('close', () => process.exit()).resume()
}

try {
  await connectDB()
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message)
  process.exit(1)
}

app.listen(PORT, HOST, (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Close the program that uses it, or change PORT in .env`)
    process.exit(1)
  }
  if (error) throw error
  console.log(`Server running on http://${HOST}:${PORT}`)
  startReminders()
})
