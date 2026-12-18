import { createContext } from 'react'

// The follow-ups that need attention now, for the badges in the sidebar and the page header.
export const DueContext = createContext({ overdue: 0, today: 0 })
