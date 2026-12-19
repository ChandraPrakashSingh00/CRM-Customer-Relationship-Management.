import express from 'express'
import { blockOtherSites } from './middleware/block-other-sites.js'
import { errorHandler } from './middleware/error-handler.js'
import dashboardRoutes from './routes/dashboard.js'
import employeeRoutes from './routes/employees.js'
import followUpRoutes from './routes/follow-ups.js'
import leadRoutes from './routes/leads.js'
import reminderRoutes from './routes/reminders.js'
import reportRoutes from './routes/reports.js'

export const app = express()

app.use(blockOtherSites)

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
