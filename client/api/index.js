// Runs the API from the server folder on Vercel, which sends every /api request here
// (see vercel.json). On your own computer, server/src/server.js does this instead.

// Vercel's clock is in UTC. This has to come before the server code loads, so that
// "today" and the days in the reports are the days in India.
process.env.TZ = 'Asia/Kolkata'

const { app } = await import('../../server/src/app.js')
const { connectDB } = await import('../../server/src/config/db.js')

export default async function handler(req, res) {
  try {
    await connectDB()
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message)
    res.statusCode = 503
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        message: 'The database is not connected. Check MONGODB_URI in the Vercel settings.',
      }),
    )
    return
  }
  app(req, res)
}
