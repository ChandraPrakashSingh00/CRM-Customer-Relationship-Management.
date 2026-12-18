import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crm'

let connecting = null

async function connect() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10 })

  const { connection } = mongoose
  // MongoDB creates a database that does not exist yet, so a typing mistake in the name
  // opens an empty CRM. Showing the name makes that easy to notice.
  console.log(`MongoDB connected, database: ${connection.name}`)

  // Mongoose connects again by itself; these only report it.
  connection.on('disconnected', () => console.error('MongoDB connection lost, trying again'))
  connection.on('connected', () => console.log('MongoDB connected again'))
}

// Connects once, however often it is called. After a failure, the next call tries again.
export function connectDB() {
  connecting ??= connect().catch((error) => {
    connecting = null
    throw error
  })
  return connecting
}
