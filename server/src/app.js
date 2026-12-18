import express from 'express'
import { errorHandler } from './error-handler.js'
import dashboardRoutes from './routes/dashboard.js'
import employeeRoutes from './routes/employees.js'
import followUpRoutes from './routes/follow-ups.js'
import leadRoutes from './routes/leads.js'
import reminderRoutes from './routes/reminders.js'
import reportRoutes from './routes/reports.js'

export const app = express()

// Stops other websites from using this API through the visitor's browser.
app.use((req, res, next) => {
  if (req.get('Sec-Fetch-Site') === 'cross-site') {
    return res.status(403).json({ message: 'Requests from other websites are not allowed' })
  }
  next()
})

// Large enough for a spreadsheet import
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/dashboard', dashboardRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/follow-ups', followUpRoutes)
app.use('/api/leads', leadRoutes)
app.use('/api/reminders', reminderRoutes)
app.use('/api/reports', reportRoutes)

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found' })
})

app.use(errorHandler)
